"use client";

import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { Edges, Line } from "@react-three/drei";
import {
  MathHtmlLabel,
  StudioCanvasShell,
  toThree,
  type CameraPose,
} from "./StudioCanvasShell";
import { vnNum } from "../svgMathShared";

export type VDiagramCameraPreset = "iso" | "front" | "vertex";

export const V_DIAGRAM_CAMERA_POSES: Record<VDiagramCameraPreset, CameraPose> = {
  iso: { position: [4.8, 3.4, 5.0], target: [0, 0.3, 0] },
  front: { position: [0.02, 0.42, 5.8], target: [0, 0.3, 0] },
  vertex: { position: [2.3, 0.2, 2.8], target: [0, -0.48, 0] },
};

const X_SCALE = 0.9;
const T_SCALE = 0.65;
const DEPTH_HALF = 0.7;

function vToThree(x: number, depth: number, t: number): [number, number, number] {
  return toThree(x * X_SCALE, depth, t * T_SCALE, 1);
}

function DemandInvalidator({ value }: { value: number }) {
  const { invalidate } = useThree();
  useEffect(() => {
    invalidate();
  }, [value, invalidate]);
  return null;
}

function AxisArrowCone({
  position,
  rotation,
  color = "#141413",
}: {
  position: [number, number, number];
  rotation: [number, number, number];
  color?: string;
}) {
  return (
    <mesh position={position} rotation={rotation}>
      <coneGeometry args={[0.048, 0.14, 14]} />
      <meshStandardMaterial color={color} roughness={0.45} metalness={0.1} />
    </mesh>
  );
}

function ParabolicRibbonMesh() {
  const { geometry, frontCurve, backCurve, centerCurve } = useMemo(() => {
    const segments = 64;
    const xMin = -2;
    const xMax = 2;
    const positions: number[] = [];
    const indices: number[] = [];
    const frontPts: [number, number, number][] = [];
    const backPts: [number, number, number][] = [];
    const midPts: [number, number, number][] = [];

    for (let i = 0; i <= segments; i += 1) {
      const x = xMin + ((xMax - xMin) * i) / segments;
      const t = x * x - 1;
      const pFront = vToThree(x, -DEPTH_HALF, t);
      const pBack = vToThree(x, DEPTH_HALF, t);
      const pMid = vToThree(x, 0, t);

      positions.push(...pFront, ...pBack);
      frontPts.push(pFront);
      backPts.push(pBack);
      midPts.push(pMid);

      if (i < segments) {
        const a = i * 2;
        const b = i * 2 + 1;
        const c = (i + 1) * 2;
        const d = (i + 1) * 2 + 1;
        indices.push(a, b, c);
        indices.push(b, d, c);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();

    return {
      geometry: geo,
      frontCurve: frontPts,
      backCurve: backPts,
      centerCurve: midPts,
    };
  }, []);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  const ribs = useMemo(() => {
    return [-1.5, -1, 0, 1, 1.5].map((x) => {
      const t = x * x - 1;
      return {
        x,
        pts: [
          vToThree(x, -DEPTH_HALF, t),
          vToThree(x, DEPTH_HALF, t),
        ] as [number, number, number][],
      };
    });
  }, []);

  return (
    <group>
      {/* Translucent ceramic parabolic trough */}
      <mesh geometry={geometry}>
        <meshStandardMaterial
          color="#DDD6C7"
          transparent
          opacity={0.44}
          roughness={0.42}
          metalness={0.05}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Crisp boundary curves */}
      <Line points={frontCurve} color="#141413" lineWidth={2.2} />
      <Line points={backCurve} color="#141413" lineWidth={2.2} />
      <Line
        points={centerCurve}
        color="#57534E"
        lineWidth={1.2}
        dashed
        dashSize={0.08}
        gapSize={0.06}
      />

      {/* Structural cross-ribs across depth */}
      {ribs.map((r) => (
        <Line
          key={`rib-${r.x}`}
          points={r.pts}
          color={r.x === 0 ? "#57534E" : "#C6BFA8"}
          lineWidth={r.x === 0 ? 1.4 : 1.0}
        />
      ))}
    </group>
  );
}

export interface VDiagram3DSceneProps {
  tValue: number;
  presetId: VDiagramCameraPreset;
  resetNonce: number;
  isVisible: boolean;
  reducedMotion: boolean;
}

export function VDiagram3DScene({
  tValue,
  presetId,
  resetNonce,
  isVisible,
  reducedMotion,
}: VDiagram3DSceneProps) {
  const isTangent = Math.abs(tValue - -1) < 0.01;
  const isAbove = tValue > -1;
  const rootAbs = isAbove ? Math.sqrt(tValue + 1) : 0;

  const planeColor = isTangent
    ? "#C96442"
    : isAbove
    ? "#059669"
    : "#78716C";
  const planeBorderColor = isTangent
    ? "#9A4326"
    : isAbove
    ? "#047857"
    : "#57534E";

  const planeWidth = 4.5 * X_SCALE;
  const planeDepth = DEPTH_HALF * 2 + 0.56;
  const planeCenter = useMemo(() => vToThree(0, 0, tValue), [tValue]);

  const cameraPose = V_DIAGRAM_CAMERA_POSES[presetId];

  return (
    <StudioCanvasShell
      isVisible={isVisible}
      reducedMotion={reducedMotion}
      cameraPose={cameraPose}
      resetNonce={resetNonce}
      shadowY={-1.42}
      maxDistance={14}
      minDistance={3.2}
    >
      <DemandInvalidator value={tValue} />

      {/* Reference Axes Ox and Ot on central plane depth = 0 */}
      <Line
        points={[vToThree(-2.25, 0, 0), vToThree(2.15, 0, 0)]}
        color="#141413"
        lineWidth={1.7}
      />
      <AxisArrowCone
        position={vToThree(2.15, 0, 0)}
        rotation={[0, 0, -Math.PI / 2]}
      />
      <MathHtmlLabel position={vToThree(2.15, 0, 0.22)} className="italic font-semibold">
        x
      </MathHtmlLabel>

      <Line
        points={[vToThree(0, 0, -2.05), vToThree(0, 0, 3.15)]}
        color="#141413"
        lineWidth={1.7}
      />
      <AxisArrowCone
        position={vToThree(0, 0, 3.15)}
        rotation={[0, 0, 0]}
      />
      <MathHtmlLabel position={vToThree(0.24, 0, 3.25)} className="italic font-semibold">
        t = u(x)
      </MathHtmlLabel>

      {/* Origin & Vertex Markers */}
      <mesh position={vToThree(0, 0, 0)}>
        <sphereGeometry args={[0.04, 14, 14]} />
        <meshStandardMaterial color="#141413" roughness={0.4} />
      </mesh>
      <MathHtmlLabel position={vToThree(-0.24, 0, 0.22)} className="italic">
        O
      </MathHtmlLabel>

      {/* Parabolic Trough u(x) = x^2 - 1 */}
      <ParabolicRibbonMesh />

      {/* Translucent Horizontal Slicing Plane t = t0 */}
      <group position={planeCenter}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[planeWidth, planeDepth]} />
          <meshStandardMaterial
            color={planeColor}
            transparent
            opacity={isTangent ? 0.26 : isAbove ? 0.22 : 0.16}
            roughness={0.45}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
          <Edges threshold={1} color={planeBorderColor} />
        </mesh>
      </group>

      {/* Label on slicing plane */}
      <MathHtmlLabel
        position={vToThree(-1.72, -DEPTH_HALF - 0.18, tValue + 0.14)}
        className={
          isTangent
            ? "!bg-[#FBF2EE]/95 !border-[#E9C6B8] !text-[#9A4326] font-semibold"
            : isAbove
            ? "!bg-[#EBF5F0]/95 !border-[#059669]/40 !text-[#065F46] font-semibold"
            : "font-semibold"
        }
      >
        {`t = ${vnNum(tValue, 2)}`}
      </MathHtmlLabel>

      {/* Case 1: t0 > -1 -> 2 piercing intersection lines + spheres + vertical projection drops to Ox */}
      {isAbove &&
        [-rootAbs, rootAbs].map((rx, idx) => (
          <group key={`pierce-${idx}`}>
            {/* Piercing line along ribbon depth */}
            <Line
              points={[
                vToThree(rx, -DEPTH_HALF, tValue),
                vToThree(rx, DEPTH_HALF, tValue),
              ]}
              color="#047857"
              lineWidth={3.6}
            />
            {/* Front & center intersection spheres */}
            <mesh position={vToThree(rx, 0, tValue)}>
              <sphereGeometry args={[0.072, 18, 18]} />
              <meshStandardMaterial
                color="#047857"
                roughness={0.25}
                metalness={0.18}
              />
            </mesh>
            <mesh position={vToThree(rx, -DEPTH_HALF, tValue)}>
              <sphereGeometry args={[0.056, 16, 16]} />
              <meshStandardMaterial
                color="#059669"
                roughness={0.28}
                metalness={0.15}
              />
            </mesh>
            {/* Vertical dashed projection drop down to Ox axis */}
            <Line
              points={[
                vToThree(rx, 0, tValue),
                vToThree(rx, 0, 0),
              ]}
              color="#059669"
              lineWidth={1.8}
              dashed
              dashSize={0.09}
              gapSize={0.06}
            />
            {/* Foot marker on Ox axis */}
            <mesh position={vToThree(rx, 0, 0)}>
              <sphereGeometry args={[0.048, 14, 14]} />
              <meshStandardMaterial color="#047857" roughness={0.3} />
            </mesh>
            <MathHtmlLabel
              position={vToThree(rx, 0, tValue + 0.28)}
              className="!bg-[#EBF5F0]/95 !border-[#059669]/40 !text-[#065F46] font-semibold"
            >
              {`x = ${rx < 0 ? "−" : ""}${vnNum(Math.abs(rx), 2)}`}
            </MathHtmlLabel>
          </group>
        ))}

      {/* Case 2: t0 = -1 -> Tangent vertex warning ring + cross marker */}
      {isTangent ? (
        <group>
          {/* Highlighted tangent line along the trough floor */}
          <Line
            points={[
              vToThree(0, -DEPTH_HALF, -1),
              vToThree(0, DEPTH_HALF, -1),
            ]}
            color="#C96442"
            lineWidth={3.6}
          />
          {/* Terracotta warning ring around vertex (0, -1) */}
          <mesh
            position={vToThree(0, 0, -1)}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <torusGeometry args={[0.24, 0.024, 16, 40]} />
            <meshStandardMaterial
              color="#C96442"
              roughness={0.3}
              metalness={0.18}
            />
          </mesh>
          {/* 3D Cross marker (X) at the tangent vertex */}
          <Line
            points={[
              vToThree(-0.16, -0.16, -0.96),
              vToThree(0.16, 0.16, -0.96),
            ]}
            color="#9A4326"
            lineWidth={3.4}
          />
          <Line
            points={[
              vToThree(0.16, -0.16, -0.96),
              vToThree(-0.16, 0.16, -0.96),
            ]}
            color="#9A4326"
            lineWidth={3.4}
          />
          {/* Projection drop up to x = 0 on Ox (counted once via u'(x)=0) */}
          <Line
            points={[vToThree(0, 0, -1), vToThree(0, 0, 0)]}
            color="#C96442"
            lineWidth={1.6}
            dashed
            dashSize={0.08}
            gapSize={0.06}
          />
          <MathHtmlLabel
            position={vToThree(0.42, -DEPTH_HALF - 0.16, -1.32)}
            className="!bg-[#FBF2EE]/95 !border-[#E9C6B8] !text-[#9A4326] font-semibold"
          >
            Đỉnh chạm (0; −1) · Gạch B3
          </MathHtmlLabel>
        </group>
      ) : (
        /* Static subtle vertex reference label when not in tangent trap mode */
        <MathHtmlLabel position={vToThree(0, -DEPTH_HALF - 0.15, -1.3)}>
          (0; −1)
        </MathHtmlLabel>
      )}
    </StudioCanvasShell>
  );
}

export default VDiagram3DScene;
