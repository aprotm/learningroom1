"use client";

import React, { useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Edges } from "@react-three/drei";

export type ThinkingFacetIndex = 0 | 1 | 2;

interface GeometryOfThinkingCanvasProps {
  activeFacet: ThinkingFacetIndex;
  isVisible: boolean;
  reducedMotion: boolean;
}

const FACET_TARGETS: Record<
  ThinkingFacetIndex,
  { rotX: number; rotY: number; rotZ: number }
> = {
  // 0: Quantitative — highlights emerald geometric ring & vertical reasoning axis
  0: { rotX: 0.24, rotY: 0.35, rotZ: 0.08 },
  // 1: Qualitative — turns ceramic discourse tablet & meridian plane forward
  1: { rotX: 0.14, rotY: 1.52, rotZ: -0.06 },
  // 2: Elective Science/English — foregrounds terracotta discovery orbit & prism nodes
  2: { rotX: -0.18, rotY: -0.95, rotZ: 0.12 },
};

function ThinkingSculpture({
  activeFacet,
  reducedMotion,
}: {
  activeFacet: ThinkingFacetIndex;
  reducedMotion: boolean;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const quantRingRef = useRef<THREE.Group>(null);
  const qualRingRef = useRef<THREE.Group>(null);
  const electiveRingRef = useRef<THREE.Group>(null);
  const innerCoreRef = useRef<THREE.Mesh>(null);
  const driftRef = useRef(0);

  // Precision vertex coordinates along the emerald Quantitative ring
  const quantNodes = useMemo(() => {
    const r = 1.52;
    return [0, (2 * Math.PI) / 3, (4 * Math.PI) / 3].map((angle) => [
      Math.cos(angle) * r,
      Math.sin(angle) * r,
      0,
    ]) as [number, number, number][];
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const target = FACET_TARGETS[activeFacet];

    if (!reducedMotion) {
      driftRef.current += dt * 0.055;
    }

    const pointerX = reducedMotion ? 0 : state.pointer.x * 0.12;
    const pointerY = reducedMotion ? 0 : state.pointer.y * 0.09;

    if (rootRef.current) {
      const targetX = target.rotX - pointerY;
      const targetY = target.rotY + driftRef.current + pointerX;
      const targetZ = target.rotZ;

      const lerpFactor = reducedMotion ? 1 : 1 - Math.exp(-3.4 * dt);
      rootRef.current.rotation.x = THREE.MathUtils.lerp(
        rootRef.current.rotation.x,
        targetX,
        lerpFactor
      );
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        targetY,
        lerpFactor
      );
      rootRef.current.rotation.z = THREE.MathUtils.lerp(
        rootRef.current.rotation.z,
        targetZ,
        lerpFactor
      );
    }

    if (!reducedMotion) {
      if (quantRingRef.current) {
        quantRingRef.current.rotation.z += dt * (activeFacet === 0 ? 0.14 : 0.04);
      }
      if (qualRingRef.current) {
        qualRingRef.current.rotation.z -= dt * (activeFacet === 1 ? 0.12 : 0.035);
      }
      if (electiveRingRef.current) {
        electiveRingRef.current.rotation.z += dt * (activeFacet === 2 ? 0.15 : 0.045);
      }
      if (innerCoreRef.current) {
        innerCoreRef.current.rotation.y -= dt * 0.12;
      }
    }
  });

  return (
    <group position={[0, -0.04, 0]}>
      <group ref={rootRef} rotation={[0.24, 0.35, 0.08]}>
        {/* 1. Central Faceted Porcelain Polyhedron — Structured Reasoning Core */}
        <mesh castShadow receiveShadow>
          <icosahedronGeometry args={[0.88, 0]} />
          <meshStandardMaterial
            color="#F5F1E8"
            roughness={0.44}
            metalness={0.04}
          />
          <Edges threshold={1} color="#1C1917" />
        </mesh>

        {/* Subtle Architectural Dual Wireframe Shell */}
        <mesh scale={1.07}>
          <icosahedronGeometry args={[0.88, 0]} />
          <meshBasicMaterial
            color="#141413"
            wireframe
            transparent
            opacity={0.12}
          />
        </mesh>

        {/* Inner Emerald Reasoning Core (visible subtly in geometric aperture / axis) */}
        <mesh ref={innerCoreRef} position={[0, 0, 0]}>
          <octahedronGeometry args={[0.42, 0]} />
          <meshStandardMaterial
            color="#059669"
            roughness={0.28}
            metalness={0.28}
          />
        </mesh>

        {/* Vertical Drafting Axis Needle (Mathematical Precision) */}
        <mesh position={[0, 0, 0]}>
          <cylinderGeometry args={[0.009, 0.009, 2.75, 12]} />
          <meshStandardMaterial
            color="#292524"
            roughness={0.5}
            metalness={0.2}
          />
        </mesh>
        <mesh position={[0, 1.38, 0]}>
          <octahedronGeometry args={[0.085, 0]} />
          <meshStandardMaterial
            color="#047857"
            roughness={0.25}
            metalness={0.35}
          />
          <Edges threshold={1} color="#141413" />
        </mesh>
        <mesh position={[0, -1.38, 0]}>
          <octahedronGeometry args={[0.065, 0]} />
          <meshStandardMaterial
            color="#C96442"
            roughness={0.35}
            metalness={0.2}
          />
        </mesh>

        {/* 2. Facet 0 — Quantitative Plane (HSARoom Brand Green #059669) */}
        <group rotation={[0.56, 0.22, 0.16]}>
          <group ref={quantRingRef}>
            <mesh>
              <torusGeometry args={[1.52, activeFacet === 0 ? 0.036 : 0.026, 20, 96]} />
              <meshStandardMaterial
                color={activeFacet === 0 ? "#047857" : "#059669"}
                roughness={0.3}
                metalness={0.34}
              />
            </mesh>
            {quantNodes.map((pos, idx) => (
              <mesh key={idx} position={pos}>
                <sphereGeometry args={[idx === 0 ? 0.072 : 0.052, 16, 16]} />
                <meshStandardMaterial
                  color={idx === 0 ? "#047857" : "#F5F1E8"}
                  roughness={0.32}
                  metalness={0.2}
                />
              </mesh>
            ))}
          </group>
        </group>

        {/* 3. Facet 1 — Qualitative Meridian & Ceramic Discourse Slab */}
        <group rotation={[-0.46, 0.68, -0.28]}>
          <group ref={qualRingRef}>
            <mesh>
              <torusGeometry args={[1.76, activeFacet === 1 ? 0.028 : 0.018, 16, 96]} />
              <meshStandardMaterial
                color={activeFacet === 1 ? "#141413" : "#44403C"}
                roughness={0.55}
                metalness={0.12}
              />
            </mesh>
            {/* Floating ceramic reading plate symbolizing structured discourse */}
            <mesh position={[1.76, 0, 0]} rotation={[0.2, 0.4, 0.1]}>
              <boxGeometry args={[0.42, 0.54, 0.032]} />
              <meshStandardMaterial
                color="#FAF9F5"
                roughness={0.5}
                metalness={0.04}
              />
              <Edges threshold={1} color="#1C1917" />
            </mesh>
          </group>
        </group>

        {/* 4. Facet 2 — Elective Science & English Orbit (Terracotta #C96442) */}
        <group rotation={[1.14, -0.34, 0.42]}>
          <group ref={electiveRingRef}>
            <mesh>
              <torusGeometry args={[1.28, activeFacet === 2 ? 0.034 : 0.022, 18, 88]} />
              <meshStandardMaterial
                color="#C96442"
                roughness={0.36}
                metalness={0.26}
              />
            </mesh>
            {/* Discovery prism node */}
            <mesh position={[-1.28, 0, 0]} rotation={[0.4, 0.6, 0.2]}>
              <tetrahedronGeometry args={[0.14, 0]} />
              <meshStandardMaterial
                color="#C96442"
                roughness={0.32}
                metalness={0.22}
              />
              <Edges threshold={1} color="#1C1917" />
            </mesh>
            <mesh position={[1.28, 0, 0]}>
              <sphereGeometry args={[0.058, 16, 16]} />
              <meshStandardMaterial
                color="#059669"
                roughness={0.3}
                metalness={0.28}
              />
            </mesh>
          </group>
        </group>
      </group>

      {/* Architectural Concentric Base Reference Ring */}
      <mesh position={[0, -1.72, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.48, 1.505, 72]} />
        <meshBasicMaterial color="#D6D0C4" side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, -1.72, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.96, 0.975, 64]} />
        <meshBasicMaterial color="#E2DDD2" side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

export function GeometryOfThinkingCanvas({
  activeFacet,
  isVisible,
  reducedMotion,
}: GeometryOfThinkingCanvasProps) {
  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ position: [0, 0.22, 6.75], fov: 34 }}
      frameloop={isVisible && !reducedMotion ? "always" : "demand"}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      }}
      style={{ width: "100%", height: "100%" }}
    >
      {/* 100% Local Procedural Studio Lighting (Zero External HDR Fetches) */}
      <hemisphereLight args={["#FAF9F5", "#DDD6C7", 1.2]} />
      <directionalLight position={[4.5, 6.2, 4.8]} intensity={1.85} color="#FFF9F0" />
      <directionalLight position={[-4.5, 2.2, -3.5]} intensity={0.75} color="#DFF2EA" />
      <pointLight position={[1.8, -2.2, 2.5]} intensity={0.35} color="#F2D7C8" />

      <ThinkingSculpture
        activeFacet={activeFacet}
        reducedMotion={reducedMotion}
      />

      {/* Baked single-frame contact shadow for calm studio grounding & low GPU cost */}
      <ContactShadows
        position={[0, -1.76, 0]}
        opacity={0.26}
        scale={6.4}
        blur={2.4}
        far={4.2}
        color="#292524"
        frames={1}
      />
    </Canvas>
  );
}
