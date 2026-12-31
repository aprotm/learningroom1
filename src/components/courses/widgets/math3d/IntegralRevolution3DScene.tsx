"use client";

import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import {
  CameraPose,
  MathHtmlLabel,
  StudioCanvasShell,
} from "./StudioCanvasShell";

export type IntegralMode = "revolution" | "signed-area";

export interface IntegralRevolution3DSceneProps {
  mode: IntegralMode;
  sweepAngle: number;
  x0: number;
  absMode: boolean;
  cameraPose: CameraPose;
  resetNonce: number;
  isVisible: boolean;
  reducedMotion: boolean;
}

const REV_SCALE = 0.85;
const REV_CENTER_X = 2;

const AREA_X_CENTER = 0.5;
const AREA_X_SCALE = 0.9;
const AREA_Y_SCALE = 0.65;

function DemandInvalidator({ deps }: { deps: ReadonlyArray<unknown> }) {
  const { invalidate } = useThree();
  useEffect(() => {
    invalidate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [invalidate, ...deps]);
  return null;
}

function RevolutionModeGroup({
  sweepAngle,
  x0,
}: {
  sweepAngle: number;
  x0: number;
}) {
  const sweepRad = (sweepAngle * Math.PI) / 180;
  const r0 = Math.sqrt(x0) * REV_SCALE;
  const x0Three = (x0 - REV_CENTER_X) * REV_SCALE;
  const xMinThree = (0 - REV_CENTER_X) * REV_SCALE;
  const xMaxThree = (4 - REV_CENTER_X) * REV_SCALE;

  // Profile curve y = sqrt(x) along top meridian (phiStart = -PI/2 rotated by [0,0,-PI/2] -> +Y)
  const curvePoints = useMemo(() => {
    const pts: [number, number, number][] = [];
    const steps = 48;
    for (let i = 0; i <= steps; i++) {
      const x = (i / steps) * 4;
      pts.push([(x - REV_CENTER_X) * REV_SCALE, Math.sqrt(x) * REV_SCALE, 0]);
    }
    return pts;
  }, []);

  // Revolve y = sqrt(x) around Ox via LatheGeometry (Y-axis rotated -PI/2 around Z -> +X)
  const latheGeo = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    const steps = 44;
    for (let i = 0; i <= steps; i++) {
      const x = (i / steps) * 4;
      pts.push(new THREE.Vector2(Math.sqrt(x) * REV_SCALE, (x - REV_CENTER_X) * REV_SCALE));
    }
    return new THREE.LatheGeometry(pts, 56, -Math.PI / 2, sweepRad);
  }, [sweepRad]);

  // Rim ring at x = 4 (partial arc matching sweepRad)
  const endRimPoints = useMemo(() => {
    const pts: [number, number, number][] = [];
    const R = 2 * REV_SCALE;
    const steps = 48;
    for (let i = 0; i <= steps; i++) {
      const theta = (i / steps) * sweepRad;
      pts.push([xMaxThree, R * Math.cos(theta), R * Math.sin(theta)]);
    }
    return pts;
  }, [sweepRad, xMaxThree]);

  // Cross-section slice rim at x0
  const sliceRimPoints = useMemo(() => {
    const pts: [number, number, number][] = [];
    const steps = 48;
    for (let i = 0; i <= steps; i++) {
      const theta = (i / steps) * Math.PI * 2;
      pts.push([x0Three, r0 * Math.cos(theta), r0 * Math.sin(theta)]);
    }
    return pts;
  }, [x0Three, r0]);

  useEffect(() => {
    return () => {
      latheGeo.dispose();
    };
  }, [latheGeo]);

  return (
    <group>
      {/* Reference floor grid */}
      <gridHelper args={[5.4, 12, "#D6D0C4", "#E6E2D8"]} position={[0, -1.78, 0]} />

      {/* Ox and Oy mathematical axes */}
      <Line
        points={[
          [xMinThree - 0.5, 0, 0],
          [xMaxThree + 0.6, 0, 0],
        ]}
        color="#141413"
        lineWidth={1.6}
      />
      <mesh position={[xMaxThree + 0.6, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <coneGeometry args={[0.048, 0.14, 14]} />
        <meshStandardMaterial color="#141413" roughness={0.4} />
      </mesh>
      <Line
        points={[
          [xMinThree, -0.45, 0],
          [xMinThree, 2.05, 0],
        ]}
        color="#57534E"
        lineWidth={1.4}
      />
      <mesh position={[xMinThree, 2.05, 0]}>
        <coneGeometry args={[0.045, 0.13, 14]} />
        <meshStandardMaterial color="#57534E" roughness={0.4} />
      </mesh>

      <MathHtmlLabel position={[xMaxThree + 0.68, 0, 0]}>
        <span className="italic">x</span>
      </MathHtmlLabel>
      <MathHtmlLabel position={[xMinThree, 2.18, 0]}>
        <span className="italic">y</span>
      </MathHtmlLabel>
      <MathHtmlLabel position={[xMinThree - 0.16, -0.18, 0]}>
        <span className="italic">O</span>
      </MathHtmlLabel>

      {/* Solid of Revolution Shell */}
      <mesh geometry={latheGeo} rotation={[0, 0, -Math.PI / 2]}>
        <meshStandardMaterial
          color="#059669"
          transparent
          opacity={0.42}
          roughness={0.34}
          metalness={0.12}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Generating curve y = sqrt(x) */}
      <Line points={curvePoints} color="#141413" lineWidth={2.5} />
      <Line points={endRimPoints} color="#047857" lineWidth={1.8} />

      <MathHtmlLabel position={[(2.6 - REV_CENTER_X) * REV_SCALE, Math.sqrt(2.6) * REV_SCALE + 0.35, 0]}>
        <span className="font-semibold">y = √x</span>
      </MathHtmlLabel>

      {/* Cross-section slice disk at x0 */}
      <mesh position={[x0Three, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <circleGeometry args={[r0, 48]} />
        <meshStandardMaterial
          color="#C96442"
          transparent
          opacity={0.38}
          roughness={0.38}
          side={THREE.DoubleSide}
        />
      </mesh>
      <Line points={sliceRimPoints} color="#9A4326" lineWidth={2.2} />

      {/* Radius r = sqrt(x0) segment drawn downward on slice disk */}
      <Line
        points={[
          [x0Three, 0, 0],
          [x0Three, -r0, 0],
        ]}
        color="#9A4326"
        lineWidth={2.6}
      />
      <mesh position={[x0Three, 0, 0]}>
        <sphereGeometry args={[0.055, 16, 16]} />
        <meshStandardMaterial color="#9A4326" roughness={0.3} />
      </mesh>
      <mesh position={[x0Three, -r0, 0]}>
        <sphereGeometry args={[0.055, 16, 16]} />
        <meshStandardMaterial color="#9A4326" roughness={0.3} />
      </mesh>

      <MathHtmlLabel position={[x0Three, -r0 * 0.55 - 0.22, 0]}>
        <span className="font-semibold text-[#9A4326]">
          r = √{x0.toFixed(1).replace(".", ",")}
        </span>
      </MathHtmlLabel>
      <MathHtmlLabel position={[x0Three, 0.22, 0]}>
        <span className="font-mono text-[#57534E]">
          x₀ = {x0.toFixed(1).replace(".", ",")}
        </span>
      </MathHtmlLabel>
    </group>
  );
}

function SignedAreaModeGroup({ absMode }: { absMode: boolean }) {
  const depth = 0.72;
  const halfDepth = depth / 2;

  const { negGeo, posGeo, curvePts, absMidPts } = useMemo(() => {
    const to2D = (x: number, y: number): [number, number] => [
      (x - AREA_X_CENTER) * AREA_X_SCALE,
      y * AREA_Y_SCALE,
    ];

    // Negative/flipped region on [-1, 1]
    const negShape = new THREE.Shape();
    const [nx0, ny0] = to2D(-1, 0);
    negShape.moveTo(nx0, ny0);
    const steps = 36;
    for (let i = 0; i <= steps; i++) {
      const x = -1 + (i / steps) * 2;
      const yRaw = x * x - 1;
      const y = absMode ? Math.abs(yRaw) : yRaw;
      const [px, py] = to2D(x, y);
      negShape.lineTo(px, py);
    }
    negShape.lineTo(...to2D(1, 0));
    negShape.closePath();

    const negExtrude = new THREE.ExtrudeGeometry(negShape, {
      depth,
      bevelEnabled: false,
      curveSegments: 24,
    });
    negExtrude.translate(0, 0, -halfDepth);

    // Positive region on [1, 2]
    const posShape = new THREE.Shape();
    posShape.moveTo(...to2D(1, 0));
    for (let i = 0; i <= steps; i++) {
      const x = 1 + (i / steps) * 1;
      const [px, py] = to2D(x, x * x - 1);
      posShape.lineTo(px, py);
    }
    posShape.lineTo(...to2D(2, 0));
    posShape.closePath();

    const posExtrude = new THREE.ExtrudeGeometry(posShape, {
      depth,
      bevelEnabled: false,
      curveSegments: 24,
    });
    posExtrude.translate(0, 0, -halfDepth);

    // True curve y = x^2 - 1 on [-1.25, 2.15]
    const cPts: [number, number, number][] = [];
    for (let i = 0; i <= 60; i++) {
      const x = -1.25 + (i / 60) * 3.4;
      const [px, py] = to2D(x, x * x - 1);
      cPts.push([px, py, halfDepth + 0.015]);
    }

    // Reflected curve |x^2 - 1| on [-1, 1]
    const aPts: [number, number, number][] = [];
    for (let i = 0; i <= 36; i++) {
      const x = -1 + (i / 36) * 2;
      const [px, py] = to2D(x, Math.abs(x * x - 1));
      aPts.push([px, py, halfDepth + 0.015]);
    }

    return {
      negGeo: negExtrude,
      posGeo: posExtrude,
      curvePts: cPts,
      absMidPts: aPts,
    };
  }, [absMode, depth, halfDepth]);

  useEffect(() => {
    return () => {
      negGeo.dispose();
      posGeo.dispose();
    };
  }, [negGeo, posGeo]);

  const toX = (x: number) => (x - AREA_X_CENTER) * AREA_X_SCALE;
  const toY = (y: number) => y * AREA_Y_SCALE;

  return (
    <group>
      <gridHelper args={[5.0, 10, "#D6D0C4", "#E6E2D8"]} position={[0, -1.2, 0]} />

      {/* Axes in front plane z = halfDepth + 0.01 */}
      <Line
        points={[
          [toX(-1.45), 0, halfDepth + 0.015],
          [toX(2.4), 0, halfDepth + 0.015],
        ]}
        color="#141413"
        lineWidth={1.6}
      />
      <mesh position={[toX(2.4), 0, halfDepth + 0.015]} rotation={[0, 0, -Math.PI / 2]}>
        <coneGeometry args={[0.045, 0.13, 14]} />
        <meshStandardMaterial color="#141413" roughness={0.4} />
      </mesh>
      <Line
        points={[
          [toX(0), toY(-1.3), halfDepth + 0.015],
          [toX(0), toY(3.35), halfDepth + 0.015],
        ]}
        color="#141413"
        lineWidth={1.6}
      />
      <mesh position={[toX(0), toY(3.35), halfDepth + 0.015]}>
        <coneGeometry args={[0.045, 0.13, 14]} />
        <meshStandardMaterial color="#141413" roughness={0.4} />
      </mesh>

      {/* Negative / Flipped slab [-1, 1] */}
      <mesh geometry={negGeo}>
        <meshStandardMaterial
          color={absMode ? "#059669" : "#C96442"}
          transparent
          opacity={0.72}
          roughness={0.35}
          metalness={0.08}
        />
      </mesh>

      {/* Positive slab [1, 2] */}
      <mesh geometry={posGeo}>
        <meshStandardMaterial
          color="#059669"
          transparent
          opacity={0.76}
          roughness={0.35}
          metalness={0.08}
        />
      </mesh>

      {/* Curves */}
      <Line
        points={curvePts}
        color="#141413"
        lineWidth={2.2}
        dashed={absMode}
        dashSize={0.09}
        gapSize={0.06}
      />
      {absMode && <Line points={absMidPts} color="#047857" lineWidth={2.5} />}

      {/* Landmarks */}
      <MathHtmlLabel position={[toX(2.5), 0, halfDepth]}>
        <span className="italic">x</span>
      </MathHtmlLabel>
      <MathHtmlLabel position={[toX(0), toY(3.52), halfDepth]}>
        <span className="italic">y</span>
      </MathHtmlLabel>
      <MathHtmlLabel position={[toX(0), absMode ? toY(0.55) : toY(-0.55), halfDepth + 0.1]}>
        <span className={`font-bold ${absMode ? "text-[#065F46]" : "text-[#9A4326]"}`}>
          {absMode ? "+4/3" : "−4/3"}
        </span>
      </MathHtmlLabel>
      <MathHtmlLabel position={[toX(1.62), toY(0.95), halfDepth + 0.1]}>
        <span className="font-bold text-[#065F46]">+4/3</span>
      </MathHtmlLabel>
    </group>
  );
}

export function IntegralRevolution3DScene({
  mode,
  sweepAngle,
  x0,
  absMode,
  cameraPose,
  resetNonce,
  isVisible,
  reducedMotion,
}: IntegralRevolution3DSceneProps) {
  return (
    <StudioCanvasShell
      isVisible={isVisible}
      reducedMotion={reducedMotion}
      animate={false}
      cameraPose={cameraPose}
      fov={36}
      minDistance={3.0}
      maxDistance={12.0}
      maxPolarAngle={Math.PI * 0.62}
      resetNonce={resetNonce}
      shadowY={mode === "revolution" ? -1.78 : -1.2}
      showContactShadow={true}
    >
      <DemandInvalidator deps={[mode, sweepAngle, x0, absMode]} />
      {mode === "revolution" ? (
        <RevolutionModeGroup sweepAngle={sweepAngle} x0={x0} />
      ) : (
        <SignedAreaModeGroup absMode={absMode} />
      )}
    </StudioCanvasShell>
  );
}
