"use client";

import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { Line, RoundedBox } from "@react-three/drei";
import {
  type CameraPose,
  MathHtmlLabel,
  StudioCanvasShell,
} from "./StudioCanvasShell";
import { vnNum } from "../svgMathShared";

export type TrigSequenceMode = "sequence" | "trig";

export interface TrigSequence3DSceneProps {
  mode: TrigSequenceMode;
  q: number;
  theta: number;
  isVisible: boolean;
  reducedMotion: boolean;
  cameraPose: CameraPose;
  resetNonce: number;
}

const SEQUENCE_COLORS = [
  "#34D399",
  "#22C58B",
  "#10B981",
  "#0EA572",
  "#059669",
  "#048A60",
  "#047857",
  "#065F46",
] as const;

function SceneInvalidator({
  mode,
  q,
  theta,
}: {
  mode: TrigSequenceMode;
  q: number;
  theta: number;
}) {
  const { invalidate } = useThree();

  useEffect(() => {
    invalidate();
  }, [mode, q, theta, invalidate]);

  return null;
}

function SequenceConvergenceContent({ q }: { q: number }) {
  const u1 = 6;
  const sInf = u1 / (1 - q);

  const terms = useMemo(() => {
    return [1, 2, 3, 4, 5, 6, 7, 8].map((n) => ({
      n,
      sn: u1 * ((1 - Math.pow(q, n)) / (1 - q)),
    }));
  }, [q]);

  const maxVal = useMemo(
    () => Math.max(sInf * 1.25, ...terms.map((t) => Math.abs(t.sn)), 10),
    [sInf, terms]
  );

  const yBase = -1.25;
  const yMaxHeight = 2.5;
  const yLimit = yBase + (sInf / maxVal) * yMaxHeight;

  const limitPlaneOutline = useMemo<[number, number, number][]>(
    () => [
      [-2.55, yLimit, -0.95],
      [2.55, yLimit, -0.95],
      [2.55, yLimit, 0.95],
      [-2.55, yLimit, 0.95],
      [-2.55, yLimit, -0.95],
    ],
    [yLimit]
  );

  const xPositions = useMemo(
    () => terms.map((_, idx) => -2.1 + idx * 0.6),
    [terms]
  );

  const zPositions = useMemo(
    () => terms.map((_, idx) => 0.35 - idx * 0.1),
    [terms]
  );

  const h1 = Math.max((Math.max(terms[0].sn, 0) / maxVal) * yMaxHeight, 0.06);
  const h8 = Math.max((Math.max(terms[7].sn, 0) / maxVal) * yMaxHeight, 0.06);

  return (
    <group>
      {/* Stone Base Stage */}
      <RoundedBox
        args={[5.4, 0.12, 2.2]}
        radius={0.04}
        smoothness={4}
        position={[0, yBase - 0.06, 0]}
      >
        <meshStandardMaterial color="#EFECE3" roughness={0.85} metalness={0.04} />
      </RoundedBox>

      {/* Base Coordinate Reference Lines */}
      <Line
        points={[
          [-2.55, yBase + 0.005, 0.72],
          [2.55, yBase + 0.005, 0.72],
        ]}
        color="#57534E"
        lineWidth={1.4}
      />
      <Line
        points={[
          [-2.55, yBase + 0.005, -0.82],
          [-2.55, yBase + 0.005, 0.72],
        ]}
        color="#A8A29E"
        lineWidth={1}
        dashed
        dashSize={0.12}
        gapSize={0.08}
      />

      {/* 8 Stepped Partial Sum Columns S_1 ... S_8 */}
      {terms.map((t, idx) => {
        const h = Math.max((Math.max(t.sn, 0) / maxVal) * yMaxHeight, 0.06);
        const x = xPositions[idx];
        const z = zPositions[idx];
        const color = SEQUENCE_COLORS[idx];

        return (
          <group key={t.n} position={[x, yBase, z]}>
            <RoundedBox
              args={[0.42, h, 0.42]}
              radius={0.035}
              smoothness={4}
              position={[0, h / 2, 0]}
            >
              <meshStandardMaterial
                color={color}
                roughness={0.38}
                metalness={0.08}
              />
            </RoundedBox>

            {/* Subtle top cap highlight for S_8 */}
            {idx === 7 && (
              <mesh position={[0, h + 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[0.34, 0.34]} />
                <meshBasicMaterial color="#D1FAE5" transparent opacity={0.85} />
              </mesh>
            )}
          </group>
        );
      })}

      {/* Translucent Terracotta Limit Plane at S_infinity */}
      <mesh position={[0, yLimit, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[5.1, 1.9]} />
        <meshStandardMaterial
          color="#C96442"
          transparent
          opacity={0.22}
          roughness={0.5}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      <Line points={limitPlaneOutline} color="#9A4326" lineWidth={1.8} />

      {/* 3 Non-overlapping Mathematical Labels */}
      <MathHtmlLabel position={[xPositions[0], yBase + h1 + 0.24, zPositions[0]]}>
        <span className="font-semibold text-[#047857]">
          S<sub>1</sub> = {vnNum(terms[0].sn, 2)}
        </span>
      </MathHtmlLabel>

      <MathHtmlLabel position={[1.65, yBase + h8 + 0.28, zPositions[7]]}>
        <span className="font-semibold text-[#065F46]">
          S<sub>8</sub> = {vnNum(terms[7].sn, 3)}
        </span>
      </MathHtmlLabel>

      <MathHtmlLabel position={[0.95, yLimit, 0.88]}>
        <span className="font-semibold text-[#9A4326]">
          S<sub>∞</sub> = {vnNum(sInf, 2)}
        </span>
      </MathHtmlLabel>
    </group>
  );
}

function TrigHelixContent({ theta }: { theta: number }) {
  const radius = 1.05;
  const zFront = 1.8;
  const zBack = -1.8;
  const wallX = -1.55;
  const floorY = -1.45;
  const twoPi = Math.PI * 2;

  const zOfAngle = (angle: number) => zFront - (angle / twoPi) * (zFront - zBack);

  const {
    helixPoints,
    sinWavePoints,
    cosWavePoints,
    frontCirclePoints,
    activeCirclePoints,
  } = useMemo(() => {
    const steps = 120;
    const hPts: [number, number, number][] = [];
    const sPts: [number, number, number][] = [];
    const cPts: [number, number, number][] = [];

    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * twoPi;
      const cx = radius * Math.cos(t);
      const sy = radius * Math.sin(t);
      const zz = zFront - (t / twoPi) * (zFront - zBack);
      hPts.push([cx, sy, zz]);
      sPts.push([wallX, sy, zz]);
      cPts.push([cx, floorY, zz]);
    }

    const circlePts: [number, number, number][] = [];
    const activePts: [number, number, number][] = [];
    const circleSteps = 72;
    const zCur = zFront - (theta / twoPi) * (zFront - zBack);

    for (let i = 0; i <= circleSteps; i++) {
      const t = (i / circleSteps) * twoPi;
      const cx = radius * Math.cos(t);
      const sy = radius * Math.sin(t);
      circlePts.push([cx, sy, zFront]);
      activePts.push([cx, sy, zCur]);
    }

    return {
      helixPoints: hPts,
      sinWavePoints: sPts,
      cosWavePoints: cPts,
      frontCirclePoints: circlePts,
      activeCirclePoints: activePts,
    };
  }, [radius, zFront, zBack, wallX, floorY, twoPi, theta]);

  const cosT = Math.cos(theta);
  const sinT = Math.sin(theta);
  const px = radius * cosT;
  const py = radius * sinT;
  const zTheta = zOfAngle(theta);

  return (
    <group>
      {/* Floor Plane (cos theta projection surface) */}
      <mesh position={[0, floorY - 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.9, 3.9]} />
        <meshStandardMaterial
          color="#FBF2EE"
          transparent
          opacity={0.78}
          roughness={0.88}
          side={THREE.DoubleSide}
        />
      </mesh>
      <Line
        points={[
          [-1.45, floorY, zFront],
          [1.45, floorY, zFront],
          [1.45, floorY, zBack],
          [-1.45, floorY, zBack],
          [-1.45, floorY, zFront],
        ]}
        color="#E6E2D8"
        lineWidth={1.1}
      />
      {/* Floor center axis (cos = 0) */}
      <Line
        points={[
          [0, floorY + 0.004, zFront],
          [0, floorY + 0.004, zBack],
        ]}
        color="#D6CFC4"
        lineWidth={1}
        dashed
        dashSize={0.14}
        gapSize={0.1}
      />

      {/* Side Wall Plane (sin theta projection surface) */}
      <mesh position={[wallX - 0.01, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[3.9, 2.75]} />
        <meshStandardMaterial
          color="#EBF5F0"
          transparent
          opacity={0.78}
          roughness={0.88}
          side={THREE.DoubleSide}
        />
      </mesh>
      <Line
        points={[
          [wallX, -1.375, zFront],
          [wallX, 1.375, zFront],
          [wallX, 1.375, zBack],
          [wallX, -1.375, zBack],
          [wallX, -1.375, zFront],
        ]}
        color="#D1E7DD"
        lineWidth={1.1}
      />
      {/* Side wall center axis (sin = 0) */}
      <Line
        points={[
          [wallX + 0.004, 0, zFront],
          [wallX + 0.004, 0, zBack],
        ]}
        color="#B7DEC9"
        lineWidth={1}
        dashed
        dashSize={0.14}
        gapSize={0.1}
      />

      {/* Depth Center Axis (0, 0, z) */}
      <Line
        points={[
          [0, 0, zFront + 0.15],
          [0, 0, zBack - 0.15],
        ]}
        color="#78716C"
        lineWidth={1.1}
        dashed
        dashSize={0.12}
        gapSize={0.08}
      />

      {/* Front Unit Circle (z = 1.8) + Cross Axes */}
      <Line points={frontCirclePoints} color="#141413" lineWidth={2.2} />
      <Line
        points={[
          [-radius - 0.2, 0, zFront],
          [radius + 0.2, 0, zFront],
        ]}
        color="#9A4326"
        lineWidth={1.3}
      />
      <Line
        points={[
          [0, -radius - 0.2, zFront],
          [0, radius + 0.2, zFront],
        ]}
        color="#047857"
        lineWidth={1.3}
      />

      {/* Subtle Moving Circle Ring at zTheta */}
      <Line
        points={activeCirclePoints}
        color="#A8A29E"
        lineWidth={1}
        transparent
        opacity={0.45}
      />

      {/* 3D Unit Helix */}
      <Line points={helixPoints} color="#141413" lineWidth={2.4} />

      {/* Projected Sine Wave on Side Wall (Emerald) */}
      <Line points={sinWavePoints} color="#047857" lineWidth={2.6} />

      {/* Projected Cosine Wave on Floor (Terracotta) */}
      <Line points={cosWavePoints} color="#C96442" lineWidth={2.6} />

      {/* Rotating Radius Vector on Front Unit Circle */}
      <Line
        points={[
          [0, 0, zFront],
          [px, py, zFront],
        ]}
        color="#141413"
        lineWidth={2.6}
      />
      {/* Front Circle Component Projections */}
      {Math.abs(py) > 0.02 && (
        <Line
          points={[
            [px, py, zFront],
            [px, 0, zFront],
          ]}
          color="#047857"
          lineWidth={1.4}
          dashed
          dashSize={0.08}
          gapSize={0.06}
        />
      )}
      {Math.abs(px) > 0.02 && (
        <Line
          points={[
            [px, py, zFront],
            [0, py, zFront],
          ]}
          color="#C96442"
          lineWidth={1.4}
          dashed
          dashSize={0.08}
          gapSize={0.06}
        />
      )}

      {/* Radius Vector at Current Helix Depth zTheta */}
      <Line
        points={[
          [0, 0, zTheta],
          [px, py, zTheta],
        ]}
        color="#57534E"
        lineWidth={1.6}
      />

      {/* Axial Link from Front Circle Point to Helix Point */}
      {Math.abs(zFront - zTheta) > 0.02 && (
        <Line
          points={[
            [px, py, zFront],
            [px, py, zTheta],
          ]}
          color="#78716C"
          lineWidth={1.2}
          dashed
          dashSize={0.1}
          gapSize={0.08}
        />
      )}

      {/* Orthogonal Projection Rays from Helix Point to Wall & Floor */}
      <Line
        points={[
          [px, py, zTheta],
          [wallX, py, zTheta],
        ]}
        color="#059669"
        lineWidth={1.6}
        dashed
        dashSize={0.09}
        gapSize={0.06}
      />
      <Line
        points={[
          [px, py, zTheta],
          [px, floorY, zTheta],
        ]}
        color="#C96442"
        lineWidth={1.6}
        dashed
        dashSize={0.09}
        gapSize={0.06}
      />

      {/* Key Marker Spheres */}
      <mesh position={[0, 0, zFront]}>
        <sphereGeometry args={[0.045, 16, 16]} />
        <meshStandardMaterial color="#141413" />
      </mesh>
      <mesh position={[px, py, zFront]}>
        <sphereGeometry args={[0.068, 20, 20]} />
        <meshStandardMaterial color="#141413" />
      </mesh>
      <mesh position={[px, py, zTheta]}>
        <sphereGeometry args={[0.072, 20, 20]} />
        <meshStandardMaterial color="#047857" />
      </mesh>
      <mesh position={[wallX, py, zTheta]}>
        <sphereGeometry args={[0.068, 20, 20]} />
        <meshStandardMaterial color="#047857" />
      </mesh>
      <mesh position={[px, floorY, zTheta]}>
        <sphereGeometry args={[0.068, 20, 20]} />
        <meshStandardMaterial color="#C96442" />
      </mesh>

      {/* Non-overlapping Math Labels */}
      <MathHtmlLabel position={[px * 1.28, py * 1.24 + 0.16, zFront]}>
        <span className="font-semibold text-[#141413]">
          M({vnNum(cosT, 2)}; {vnNum(sinT, 2)})
        </span>
      </MathHtmlLabel>

      <MathHtmlLabel position={[wallX, 1.32, -0.85]}>
        <span className="font-semibold text-[#047857]">
          sin θ = {vnNum(sinT, 2)}
        </span>
      </MathHtmlLabel>

      <MathHtmlLabel position={[0.92, floorY + 0.08, -1.1]}>
        <span className="font-semibold text-[#9A4326]">
          cos θ = {vnNum(cosT, 2)}
        </span>
      </MathHtmlLabel>
    </group>
  );
}

export default function TrigSequence3DScene({
  mode,
  q,
  theta,
  isVisible,
  reducedMotion,
  cameraPose,
  resetNonce,
}: TrigSequence3DSceneProps) {
  return (
    <StudioCanvasShell
      isVisible={isVisible}
      reducedMotion={reducedMotion}
      animate={false}
      cameraPose={cameraPose}
      fov={37}
      minDistance={3.4}
      maxDistance={12}
      maxPolarAngle={Math.PI * 0.49}
      resetNonce={resetNonce}
      shadowY={mode === "sequence" ? -1.39 : -1.52}
      showContactShadow
    >
      <SceneInvalidator mode={mode} q={q} theta={theta} />
      {mode === "sequence" ? (
        <SequenceConvergenceContent q={q} />
      ) : (
        <TrigHelixContent theta={theta} />
      )}
    </StudioCanvasShell>
  );
}
