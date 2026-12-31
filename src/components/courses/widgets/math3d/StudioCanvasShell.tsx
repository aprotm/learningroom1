"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, OrbitControls } from "@react-three/drei";

export interface CameraPose {
  position: [number, number, number];
  target?: [number, number, number];
}

export interface StudioCanvasShellProps {
  isVisible: boolean;
  reducedMotion: boolean;
  animate?: boolean;
  cameraPose: CameraPose;
  fov?: number;
  minDistance?: number;
  maxDistance?: number;
  maxPolarAngle?: number;
  resetNonce: number;
  shadowY?: number;
  showContactShadow?: boolean;
  children: React.ReactNode;
}

export function toThree(
  x: number,
  y: number,
  z: number,
  scale = 1
): [number, number, number] {
  const tx = x * scale;
  const ty = z * scale;
  const tz = -y * scale;
  return [
    Object.is(tx, -0) ? 0 : tx,
    Object.is(ty, -0) ? 0 : ty,
    Object.is(tz, -0) ? 0 : tz,
  ];
}

export interface MathHtmlLabelProps {
  position: [number, number, number];
  children: React.ReactNode;
  center?: boolean;
  className?: string;
  distanceFactor?: number;
}

interface LabelRuntimeEntry {
  group: THREE.Group | null;
  chipEl: HTMLDivElement | null;
  center: boolean;
  distanceFactor?: number;
}

interface LabelViewItem {
  id: string;
  children: React.ReactNode;
  center: boolean;
  className: string;
  distanceFactor?: number;
}

interface LabelRegistry {
  runtimeMap: Map<string, LabelRuntimeEntry>;
  viewMap: Map<string, LabelViewItem>;
  listeners: Set<() => void>;
  invalidateCanvas: (() => void) | null;
  upsert: (item: LabelViewItem, group: THREE.Group | null) => void;
  unregister: (id: string) => void;
  setChipEl: (id: string, el: HTMLDivElement | null) => void;
  subscribe: (listener: () => void) => () => void;
  getSnapshot: () => LabelViewItem[];
}

function createLabelRegistry(): LabelRegistry {
  const runtimeMap = new Map<string, LabelRuntimeEntry>();
  const viewMap = new Map<string, LabelViewItem>();
  const listeners = new Set<() => void>();
  let snapshot: LabelViewItem[] = [];

  const emit = () => {
    snapshot = Array.from(viewMap.values());
    listeners.forEach((listener) => listener());
  };

  const registry: LabelRegistry = {
    runtimeMap,
    viewMap,
    listeners,
    invalidateCanvas: null,
    upsert(item, group) {
      const prevRuntime = runtimeMap.get(item.id);
      runtimeMap.set(item.id, {
        group,
        chipEl: prevRuntime?.chipEl ?? null,
        center: item.center,
        distanceFactor: item.distanceFactor,
      });
      viewMap.set(item.id, item);
      emit();
    },
    unregister(id) {
      const hadRuntime = runtimeMap.delete(id);
      const hadView = viewMap.delete(id);
      if (hadRuntime || hadView) {
        emit();
      }
    },
    setChipEl(id, el) {
      const entry = runtimeMap.get(id);
      if (!entry) return;
      if (entry.chipEl !== el) {
        entry.chipEl = el;
        if (el) {
          registry.invalidateCanvas?.();
        }
      }
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    getSnapshot() {
      return snapshot;
    },
  };

  return registry;
}

const LabelRegistryContext = createContext<LabelRegistry | null>(null);

export function MathHtmlLabel({
  position,
  children,
  center = true,
  className = "",
  distanceFactor,
}: MathHtmlLabelProps) {
  const id = useId();
  const registry = useContext(LabelRegistryContext);
  const groupRef = useRef<THREE.Group>(null);
  const { invalidate } = useThree();

  useEffect(() => {
    if (!registry) return;
    registry.upsert(
      {
        id,
        children,
        center,
        className,
        distanceFactor,
      },
      groupRef.current
    );
    invalidate();
  }, [id, registry, children, center, className, distanceFactor, invalidate]);

  useEffect(() => {
    invalidate();
  }, [position[0], position[1], position[2], invalidate]);

  useEffect(() => {
    return () => {
      registry?.unregister(id);
      invalidate();
    };
  }, [id, registry, invalidate]);

  return <group ref={groupRef} position={position} />;
}

const LabelChip = React.memo(function LabelChip({
  item,
  registry,
}: {
  item: LabelViewItem;
  registry: LabelRegistry;
}) {
  const setRef = useCallback(
    (el: HTMLDivElement | null) => {
      registry.setChipEl(item.id, el);
    },
    [item.id, registry]
  );

  return (
    <div
      ref={setRef}
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        pointerEvents: "none",
        visibility: "hidden",
      }}
      className={`px-1.5 py-0.5 rounded bg-[#FAF9F5]/95 border border-[#E6E2D8] text-[#141413] text-xs font-serif whitespace-nowrap shadow-xs ${item.className}`}
    >
      {item.children}
    </div>
  );
});

const LabelOverlayLayer = React.memo(function LabelOverlayLayer({
  registry,
}: {
  registry: LabelRegistry;
}) {
  const [items, setItems] = useState<LabelViewItem[]>(() => registry.getSnapshot());

  useEffect(() => {
    setItems(registry.getSnapshot());
    return registry.subscribe(() => {
      setItems(registry.getSnapshot());
    });
  }, [registry]);

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden z-[5]">
      {items.map((item) => (
        <LabelChip key={item.id} item={item} registry={registry} />
      ))}
    </div>
  );
});

function OverlayProjector({ registry }: { registry: LabelRegistry }) {
  const { invalidate } = useThree();
  const scratch = useMemo(
    () => ({
      worldPos: new THREE.Vector3(),
      ndc: new THREE.Vector3(),
      camPos: new THREE.Vector3(),
      camDir: new THREE.Vector3(),
      toLabel: new THREE.Vector3(),
      visible: [] as Array<{ chipEl: HTMLDivElement; dist: number }>,
    }),
    []
  );

  useEffect(() => {
    registry.invalidateCanvas = invalidate;
    invalidate();
    return () => {
      if (registry.invalidateCanvas === invalidate) {
        registry.invalidateCanvas = null;
      }
    };
  }, [registry, invalidate]);

  useFrame(({ camera, size }) => {
    if (size.width <= 0 || size.height <= 0) return;

    camera.updateMatrixWorld();
    camera.getWorldPosition(scratch.camPos);
    camera.getWorldDirection(scratch.camDir);

    const visible = scratch.visible;
    visible.length = 0;

    registry.runtimeMap.forEach((entry) => {
      const { group, chipEl, center, distanceFactor } = entry;
      if (!chipEl) return;
      if (!group) {
        chipEl.style.visibility = "hidden";
        return;
      }

      group.updateWorldMatrix(true, false);
      scratch.worldPos.setFromMatrixPosition(group.matrixWorld);

      scratch.toLabel.copy(scratch.worldPos).sub(scratch.camPos);
      if (
        scratch.toLabel.lengthSq() > 1e-8 &&
        scratch.toLabel.angleTo(scratch.camDir) > Math.PI / 2
      ) {
        chipEl.style.visibility = "hidden";
        return;
      }

      scratch.ndc.copy(scratch.worldPos).project(camera);
      if (
        !Number.isFinite(scratch.ndc.x) ||
        !Number.isFinite(scratch.ndc.y) ||
        scratch.ndc.z < -1 ||
        scratch.ndc.z > 1 ||
        Math.abs(scratch.ndc.x) > 1.35 ||
        Math.abs(scratch.ndc.y) > 1.35
      ) {
        chipEl.style.visibility = "hidden";
        return;
      }

      const rawX = (scratch.ndc.x * 0.5 + 0.5) * size.width;
      const rawY = (-scratch.ndc.y * 0.5 + 0.5) * size.height;
      const dist = scratch.camPos.distanceTo(scratch.worldPos);
      const scaleFactor =
        distanceFactor && dist > 0.01
          ? Math.min(1.8, Math.max(0.55, distanceFactor / dist))
          : 1;
      const chipW = (chipEl.offsetWidth || 40) * scaleFactor;
      const chipH = (chipEl.offsetHeight || 20) * scaleFactor;
      const halfW = chipW / 2;
      const halfH = chipH / 2;
      const margin = 6;

      const minX = center ? margin + halfW : margin;
      const maxX = Math.max(
        minX,
        center ? size.width - margin - halfW : size.width - margin - chipW
      );
      const minY = center ? margin + halfH : margin;
      const maxY = Math.max(
        minY,
        center ? size.height - margin - halfH : size.height - margin - chipH
      );

      const x = Math.min(maxX, Math.max(minX, rawX));
      const y = Math.min(maxY, Math.max(minY, rawY));
      const scaleStr =
        distanceFactor && dist > 0.01 ? ` scale(${scaleFactor.toFixed(3)})` : "";
      const anchorStr = center ? " translate(-50%, -50%)" : "";

      chipEl.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)${anchorStr}${scaleStr}`;
      chipEl.style.visibility = "visible";
      visible.push({ chipEl, dist });
    });

    if (visible.length === 1) {
      visible[0].chipEl.style.zIndex = "5";
    } else if (visible.length > 1) {
      visible.sort((a, b) => a.dist - b.dist);
      const denom = visible.length - 1;
      for (let i = 0; i < visible.length; i++) {
        const z = Math.max(1, Math.min(5, Math.round(5 - (i / denom) * 4)));
        visible[i].chipEl.style.zIndex = String(z);
      }
    }
  });

  return null;
}

function CameraRig({
  cameraPose,
  resetNonce,
  isVisible,
  controlsRef,
}: {
  cameraPose: CameraPose;
  resetNonce: number;
  isVisible: boolean;
  controlsRef: React.RefObject<React.ComponentRef<typeof OrbitControls> | null>;
}) {
  const { camera, invalidate, size } = useThree();
  const px = cameraPose.position[0];
  const py = cameraPose.position[1];
  const pz = cameraPose.position[2];
  const tx = cameraPose.target?.[0] ?? 0;
  const ty = cameraPose.target?.[1] ?? 0;
  const tz = cameraPose.target?.[2] ?? 0;

  useEffect(() => {
    const aspectFactor =
      size.width > 0 && size.width < size.height
        ? Math.min(1.32, Math.max(1.1, (size.height / size.width) * 1.08))
        : 1;
    camera.position.set(
      tx + (px - tx) * aspectFactor,
      ty + (py - ty) * aspectFactor,
      tz + (pz - tz) * aspectFactor
    );
    if (controlsRef.current) {
      controlsRef.current.target.set(tx, ty, tz);
      controlsRef.current.update();
    } else {
      camera.lookAt(tx, ty, tz);
    }
    camera.updateProjectionMatrix();
    invalidate();
  }, [
    px,
    py,
    pz,
    tx,
    ty,
    tz,
    size.width,
    size.height,
    resetNonce,
    camera,
    controlsRef,
    invalidate,
  ]);

  useEffect(() => {
    if (isVisible) {
      invalidate();
    }
  }, [isVisible, invalidate]);

  return null;
}

export function StudioCanvasShell({
  isVisible,
  reducedMotion,
  animate = false,
  cameraPose,
  fov = 36,
  minDistance = 3.2,
  maxDistance = 14,
  maxPolarAngle = Math.PI * 0.48,
  resetNonce,
  shadowY = -1.75,
  showContactShadow = true,
  children,
}: StudioCanvasShellProps) {
  const controlsRef = useRef<React.ComponentRef<typeof OrbitControls> | null>(null);
  const registry = useMemo(() => createLabelRegistry(), []);

  return (
    <div className="relative w-full h-full">
      <Canvas
        dpr={[1, 2]}
        camera={{ position: cameraPose.position, fov }}
        frameloop={isVisible && !reducedMotion && animate ? "always" : "demand"}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        }}
        style={{ width: "100%", height: "100%" }}
      >
        {/* 100% Local Procedural Studio Lighting (Zero External HDR Fetches) */}
        <hemisphereLight args={["#FAF9F5", "#DDD6C7", 1.25]} />
        <directionalLight position={[4.5, 6.2, 4.8]} intensity={1.85} color="#FFF9F0" />
        <directionalLight position={[-4.5, 2.2, -3.5]} intensity={0.75} color="#DFF2EA" />
        <pointLight position={[1.8, -2.2, 2.5]} intensity={0.35} color="#F2D7C8" />

        <LabelRegistryContext.Provider value={registry}>
          {children}
          <OverlayProjector registry={registry} />
        </LabelRegistryContext.Provider>

        {showContactShadow && (
          <ContactShadows
            position={[0, shadowY, 0]}
            opacity={0.22}
            scale={7.5}
            blur={2.4}
            far={4.2}
            color="#292524"
            frames={1}
          />
        )}

        <OrbitControls
          ref={controlsRef}
          makeDefault
          enablePan={false}
          enableDamping
          dampingFactor={0.08}
          minDistance={minDistance}
          maxDistance={maxDistance}
          maxPolarAngle={maxPolarAngle}
        />

        <CameraRig
          cameraPose={cameraPose}
          resetNonce={resetNonce}
          isVisible={isVisible}
          controlsRef={controlsRef}
        />
      </Canvas>

      <LabelOverlayLayer registry={registry} />
    </div>
  );
}
