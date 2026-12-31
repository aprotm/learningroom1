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

export type LinearProgrammingCameraPreset = "iso" | "top" | "peak";

export const LINEAR_PROGRAMMING_CAMERA_POSES: Record<
  LinearProgrammingCameraPreset,
  CameraPose
> = {
  iso: { position: [6.4, 4.4, 4.3], target: [0, 1.15, 0] },
  top: { position: [0.02, 7.1, 0.04], target: [0, 0.85, 0] },
  peak: { position: [3.1, 3.2, -3.5], target: [0, 1.55, -0.45] },
};

const CENTER_X = 1;
const CENTER_Y = 1.8;
const XY_SCALE = 0.75;
const Z_SCALE = 0.16;

function lpToThree(x: number, y: number, z: number): [number, number, number] {
  const sx = (x - CENTER_X) * XY_SCALE;
  const sy = (y - CENTER_Y) * XY_SCALE;
  const sz = z * Z_SCALE;
  return toThree(sx, sy, sz, 1);
}

interface LPVertex {
  key: "O" | "A" | "I" | "C";
  x: number;
  y: number;
  z: number;
  label: string;
  labelOffset: [number, number, number];
}

const LP_VERTICES: ReadonlyArray<LPVertex> = [
  {
    key: "O",
    x: 0,
    y: 0,
    z: 0,
    label: "O(0;0) · 0",
    labelOffset: [-0.12, 0.12, 0.6],
  },
  {
    key: "A",
    x: 2,
    y: 0,
    z: 10,
    label: "A(2;0) · 10",
    labelOffset: [0.35, -0.25, 0.2],
  },
  {
    key: "I",
    x: 1,
    y: 3,
    z: 17,
    label: "I(1;3) · 17",
    labelOffset: [0.0, -0.5, 2.0],
  },
  {
    key: "C",
    x: 0,
    y: 4,
    z: 16,
    label: "C(0;4) · 16",
    labelOffset: [-0.1, 0.8, -5.0],
  },
];

function computeLevelSegmentOnPrism(cVal: number): [number, number][] {
  if (cVal < -0.001 || cVal > 17.001) return [];
  if (Math.abs(cVal) < 0.001) return [[0, 0]];
  if (Math.abs(cVal - 17) < 0.001) return [[1, 3]];

  const hits: [number, number][] = [];
  const pushUnique = (x: number, y: number) => {
    const exists = hits.some(
      ([hx, hy]) => Math.abs(hx - x) < 1e-4 && Math.abs(hy - y) < 1e-4
    );
    if (!exists) hits.push([x, y]);
  };

  // Edge OA: y = 0, x in [0, 2]
  if (cVal >= 0 && cVal <= 10) {
    pushUnique(cVal / 5, 0);
  }
  // Edge AI: 3x + y = 6, x in [1, 2] -> C in [10, 17]
  if (cVal >= 10 && cVal <= 17) {
    const x = (24 - cVal) / 7;
    const y = 6 - 3 * x;
    pushUnique(x, y);
  }
  // Edge IC: x + y = 4, x in [0, 1] -> C in [16, 17]
  if (cVal >= 16 && cVal <= 17) {
    const x = cVal - 16;
    const y = 4 - x;
    pushUnique(x, y);
  }
  // Edge CO: x = 0, y in [0, 4] -> C in [0, 16]
  if (cVal >= 0 && cVal <= 16) {
    pushUnique(0, cVal / 4);
  }

  return hits;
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

function FeasiblePrismMesh() {
  const { wallGeometry, roofGeometry, baseGeometry } = useMemo(() => {
    const o0 = lpToThree(0, 0, 0);
    const a0 = lpToThree(2, 0, 0);
    const i0 = lpToThree(1, 3, 0);
    const c0 = lpToThree(0, 4, 0);

    const ot = lpToThree(0, 0, 0);
    const at = lpToThree(2, 0, 10);
    const it = lpToThree(1, 3, 17);
    const ct = lpToThree(0, 4, 16);

    const wallPositions = new Float32Array([
      // Wall O-A (triangle since O0 = Ot)
      ...o0, ...a0, ...at,
      // Wall A-I (quad)
      ...a0, ...i0, ...it,
      ...a0, ...it, ...at,
      // Wall I-C (quad)
      ...i0, ...c0, ...ct,
      ...i0, ...ct, ...it,
      // Wall C-O (triangle since O0 = Ot)
      ...c0, ...o0, ...ct,
    ]);
    const wall = new THREE.BufferGeometry();
    wall.setAttribute("position", new THREE.BufferAttribute(wallPositions, 3));
    wall.computeVertexNormals();

    const roofPositions = new Float32Array([
      ...ot, ...at, ...it,
      ...ot, ...it, ...ct,
    ]);
    const roof = new THREE.BufferGeometry();
    roof.setAttribute("position", new THREE.BufferAttribute(roofPositions, 3));
    roof.computeVertexNormals();

    const basePositions = new Float32Array([
      ...o0, ...c0, ...i0,
      ...o0, ...i0, ...a0,
    ]);
    const base = new THREE.BufferGeometry();
    base.setAttribute("position", new THREE.BufferAttribute(basePositions, 3));
    base.computeVertexNormals();

    return { wallGeometry: wall, roofGeometry: roof, baseGeometry: base };
  }, []);

  useEffect(() => {
    return () => {
      wallGeometry.dispose();
      roofGeometry.dispose();
      baseGeometry.dispose();
    };
  }, [wallGeometry, roofGeometry, baseGeometry]);

  const basePolyLine = useMemo(
    () => [
      lpToThree(0, 0, 0),
      lpToThree(2, 0, 0),
      lpToThree(1, 3, 0),
      lpToThree(0, 4, 0),
      lpToThree(0, 0, 0),
    ],
    []
  );

  const roofPolyLine = useMemo(
    () => [
      lpToThree(0, 0, 0),
      lpToThree(2, 0, 10),
      lpToThree(1, 3, 17),
      lpToThree(0, 4, 16),
      lpToThree(0, 0, 0),
    ],
    []
  );

  return (
    <group>
      {/* Base polygon OAIC on z = 0 */}
      <mesh geometry={baseGeometry}>
        <meshStandardMaterial
          color="#059669"
          transparent
          opacity={0.18}
          roughness={0.8}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      <Line points={basePolyLine} color="#047857" lineWidth={2.0} />

      {/* Translucent side walls of the truncated prism */}
      <mesh geometry={wallGeometry}>
        <meshStandardMaterial
          color="#059669"
          transparent
          opacity={0.22}
          roughness={0.38}
          metalness={0.05}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Inclined roof plane z = 5x + 4y */}
      <mesh geometry={roofGeometry}>
        <meshStandardMaterial
          color="#047857"
          transparent
          opacity={0.34}
          roughness={0.28}
          metalness={0.08}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      <Line points={roofPolyLine} color="#065F46" lineWidth={2.6} />
    </group>
  );
}

function Pillar({ x, y, zTop, isPeak }: { x: number; y: number; zTop: number; isPeak: boolean }) {
  const height = zTop * Z_SCALE;
  if (height <= 0.001) return null;
  const mid = lpToThree(x, y, zTop / 2);
  return (
    <mesh position={mid}>
      <cylinderGeometry
        args={[isPeak ? 0.028 : 0.02, isPeak ? 0.028 : 0.02, height, 14]}
      />
      <meshStandardMaterial
        color={isPeak ? "#047857" : "#059669"}
        roughness={0.32}
        metalness={0.18}
      />
    </mesh>
  );
}

export interface LinearProgramming3DSceneProps {
  cValue: number;
  presetId: LinearProgrammingCameraPreset;
  resetNonce: number;
  isVisible: boolean;
  reducedMotion: boolean;
}

export function LinearProgramming3DScene({
  cValue,
  presetId,
  resetNonce,
  isVisible,
  reducedMotion,
}: LinearProgramming3DSceneProps) {
  const isOptimal = Math.abs(cValue - 17) < 0.01;
  const isOutside = cValue > 17;

  const gridLines = useMemo(() => {
    const lines: { key: string; pts: [number, number, number][] }[] = [];
    for (let gx = 0; gx <= 4; gx += 1) {
      lines.push({
        key: `gx-${gx}`,
        pts: [lpToThree(gx, 0, 0), lpToThree(gx, 4.4, 0)],
      });
    }
    for (let gy = 0; gy <= 4; gy += 1) {
      lines.push({
        key: `gy-${gy}`,
        pts: [lpToThree(0, gy, 0), lpToThree(3.6, gy, 0)],
      });
    }
    return lines;
  }, []);

  const constraintLines = useMemo(
    () => [
      // 3x + y = 6 -> (0.35, 4.95) to (2.1, -0.3)
      [lpToThree(0.45, 4.65, 0), lpToThree(2.08, -0.24, 0)] as [
        number,
        number,
        number,
      ][],
      // x + y = 4 -> (-0.25, 4.25) to (3.5, 0.5)
      [lpToThree(-0.25, 4.25, 0), lpToThree(3.6, 0.4, 0)] as [
        number,
        number,
        number,
      ][],
    ],
    []
  );

  // Horizontal level-cut plane center & dimensions
  const planeCenter = useMemo(() => lpToThree(1.05, 2.0, cValue), [cValue]);
  const planeWidth = 2.85 * XY_SCALE;
  const planeDepth = 4.65 * XY_SCALE;

  const planeFillColor = isOutside
    ? "#C96442"
    : isOptimal
    ? "#059669"
    : "#57534E";
  const planeBorderColor = isOutside
    ? "#9A4326"
    : isOptimal
    ? "#047857"
    : "#141413";

  const levelHits = useMemo(() => computeLevelSegmentOnPrism(cValue), [cValue]);

  const baseLevelLine = useMemo(() => {
    const x1 = -0.15;
    const x2 = Math.min(cValue / 5 + 0.15, 3.5);
    return [
      lpToThree(x1, (cValue - 5 * x1) / 4, 0.02),
      lpToThree(x2, (cValue - 5 * x2) / 4, 0.02),
    ] as [number, number, number][];
  }, [cValue]);

  const cameraPose = LINEAR_PROGRAMMING_CAMERA_POSES[presetId];

  return (
    <StudioCanvasShell
      isVisible={isVisible}
      reducedMotion={reducedMotion}
      cameraPose={cameraPose}
      resetNonce={resetNonce}
      shadowY={-0.02}
      maxDistance={14}
      minDistance={3.4}
    >
      <DemandInvalidator value={cValue} />

      {/* Base Coordinate Grid on z = 0 */}
      {gridLines.map((gl) => (
        <Line key={gl.key} points={gl.pts} color="#E6E2D8" lineWidth={1} />
      ))}

      {/* Dashed constraint lines on z = 0 */}
      {constraintLines.map((pts, idx) => (
        <Line
          key={`cl-${idx}`}
          points={pts}
          color="#78716C"
          lineWidth={1.1}
          dashed
          dashSize={0.1}
          gapSize={0.07}
        />
      ))}

      {/* 2D shadow of level line 5x + 4y = C on z = 0 */}
      <Line
        points={baseLevelLine}
        color={isOutside ? "#C96442" : isOptimal ? "#047857" : "#57534E"}
        lineWidth={1.5}
        dashed
        dashSize={0.09}
        gapSize={0.06}
      />

      {/* Coordinate Axes Ox, Oy, Oz */}
      <Line
        points={[lpToThree(-0.3, 0, 0), lpToThree(2.85, 0, 0)]}
        color="#141413"
        lineWidth={1.8}
      />
      <AxisArrowCone
        position={lpToThree(2.85, 0, 0)}
        rotation={[0, 0, -Math.PI / 2]}
      />
      <MathHtmlLabel position={lpToThree(2.65, -0.2, 0.15)} className="italic font-semibold">
        x
      </MathHtmlLabel>

      <Line
        points={[lpToThree(0, -0.3, 0), lpToThree(0, 4.55, 0)]}
        color="#141413"
        lineWidth={1.8}
      />
      <AxisArrowCone
        position={lpToThree(0, 4.55, 0)}
        rotation={[-Math.PI / 2, 0, 0]}
      />
      <MathHtmlLabel position={lpToThree(0, 4.68, 0.15)} className="italic font-semibold">
        y
      </MathHtmlLabel>

      <Line
        points={[lpToThree(0, 0, 0), lpToThree(0, 0, 19.2)]}
        color="#141413"
        lineWidth={1.8}
      />
      <AxisArrowCone
        position={lpToThree(0, 0, 19.2)}
        rotation={[0, 0, 0]}
      />
      <MathHtmlLabel position={lpToThree(0.32, -0.1, 18.2)} className="italic font-semibold">
        z = F(x;y)
      </MathHtmlLabel>

      {/* Truncated Feasible Prism */}
      <FeasiblePrismMesh />

      {/* Vertical Corner Pillars at A, I, C and Base/Peak Spheres */}
      {LP_VERTICES.map((v) => {
        const isPeak = v.key === "I";
        const isHit = Math.abs(v.z - cValue) < 0.05;
        const sphereColor =
          isPeak && isOptimal
            ? "#047857"
            : isHit
            ? "#C96442"
            : isPeak
            ? "#065F46"
            : "#141413";
        return (
          <group key={v.key}>
            <Pillar x={v.x} y={v.y} zTop={v.z} isPeak={isPeak} />
            {/* Base vertex dot */}
            <mesh position={lpToThree(v.x, v.y, 0)}>
              <sphereGeometry args={[0.042, 16, 16]} />
              <meshStandardMaterial color="#047857" roughness={0.35} />
            </mesh>
            {/* Roof vertex dot */}
            {v.z > 0 && (
              <mesh position={lpToThree(v.x, v.y, v.z)}>
                <sphereGeometry
                  args={[isPeak ? (isOptimal ? 0.088 : 0.072) : 0.058, 18, 18]}
                />
                <meshStandardMaterial
                  color={sphereColor}
                  roughness={0.25}
                  metalness={0.18}
                />
              </mesh>
            )}
            {/* Peak ring when C = 17 */}
            {isPeak && isOptimal && (
              <mesh
                position={lpToThree(v.x, v.y, v.z)}
                rotation={[-Math.PI / 2, 0, 0]}
              >
                <torusGeometry args={[0.145, 0.018, 14, 36]} />
                <meshStandardMaterial color="#047857" roughness={0.25} />
              </mesh>
            )}
            <MathHtmlLabel
              position={lpToThree(
                v.x + v.labelOffset[0],
                v.y + v.labelOffset[1],
                v.z + v.labelOffset[2]
              )}
              className={
                isPeak
                  ? "!bg-[#EBF5F0]/95 !border-[#059669]/40 !text-[#065F46] font-semibold"
                  : ""
              }
            >
              {v.label}
            </MathHtmlLabel>
          </group>
        );
      })}

      {/* Movable Translucent Horizontal Level-Cut Plane z = C */}
      <group position={planeCenter}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[planeWidth, planeDepth]} />
          <meshStandardMaterial
            color={planeFillColor}
            transparent
            opacity={isOutside ? 0.24 : isOptimal ? 0.26 : 0.16}
            roughness={0.45}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
          <Edges threshold={1} color={planeBorderColor} />
        </mesh>
      </group>

      {/* Intersection segment between plane z = C and prism roof z = 5x + 4y */}
      {levelHits.length === 2 && (
        <>
          <Line
            points={[
              lpToThree(levelHits[0][0], levelHits[0][1], cValue),
              lpToThree(levelHits[1][0], levelHits[1][1], cValue),
            ]}
            color={isOptimal ? "#047857" : "#141413"}
            lineWidth={3.2}
          />
          {levelHits.map(([hx, hy], idx) => (
            <mesh key={`lh-${idx}`} position={lpToThree(hx, hy, cValue)}>
              <sphereGeometry args={[0.048, 14, 14]} />
              <meshStandardMaterial color="#047857" roughness={0.3} />
            </mesh>
          ))}
        </>
      )}

      {/* Label on the movable plane */}
      <MathHtmlLabel
        position={lpToThree(2.6, 0.9, cValue)}
        className={
          isOutside
            ? "!bg-[#FBF2EE]/95 !border-[#E9C6B8] !text-[#9A4326] font-semibold"
            : isOptimal
            ? "!bg-[#EBF5F0]/95 !border-[#059669]/40 !text-[#065F46] font-semibold"
            : "font-semibold"
        }
      >
        {`z = ${vnNum(cValue)}`}
      </MathHtmlLabel>
    </StudioCanvasShell>
  );
}

export default LinearProgramming3DScene;
