"use client";

import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import {
  CameraPose,
  MathHtmlLabel,
  StudioCanvasShell,
  toThree,
} from "./StudioCanvasShell";
import { vnNum } from "../svgMathShared";

export type BarycenterMode = "barycenter" | "balloons" | "pyramid";
export type WeightPreset = "tdm" | "mid" | "neg";

export interface BarycenterOxyz3DSceneProps {
  mode: BarycenterMode;
  preset: WeightPreset;
  mOffset: number;
  t: number;
  cameraPose: CameraPose;
  resetNonce: number;
  isVisible: boolean;
  reducedMotion: boolean;
}

const BARYCENTER_PTS = {
  A: [1, 0, 1] as const,
  B: [0, 1, -2] as const,
  C: [-3, 2, 0] as const,
};

const BARYCENTER_CENTER: [number, number, number] = [-2 / 3, 1, -1 / 3];
const BARYCENTER_SCALE = 0.55;

const BALLOON_CENTER: [number, number, number] = [-3.5, 1.5, 4.5];
const BALLOON_SCALE = 0.28;

const PYRAMID_CENTER: [number, number, number] = [0.35, 0.45, 0.35];
const PYRAMID_SCALE = 1.6;

function shiftToThree(
  p: readonly [number, number, number],
  center: readonly [number, number, number],
  scale: number
): [number, number, number] {
  return toThree(p[0] - center[0], p[1] - center[1], p[2] - center[2], scale);
}

function getPresetWeights(preset: WeightPreset): { a: number; b: number; c: number } {
  if (preset === "tdm") return { a: 3, b: -1, c: 2 };
  if (preset === "mid") return { a: 1, b: 1, c: 1 };
  return { a: 1, b: -2, c: -1 };
}

function DemandInvalidator({ deps }: { deps: ReadonlyArray<unknown> }) {
  const { invalidate } = useThree();
  useEffect(() => {
    invalidate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [invalidate, ...deps]);
  return null;
}

function AxisArrowHead({
  position,
  rotation,
  color,
}: {
  position: [number, number, number];
  rotation: [number, number, number];
  color: string;
}) {
  return (
    <mesh position={position} rotation={rotation}>
      <coneGeometry args={[0.045, 0.14, 14]} />
      <meshStandardMaterial color={color} roughness={0.45} metalness={0.1} />
    </mesh>
  );
}

function OxyzAxes({
  originMath,
  center,
  scale,
  span,
}: {
  originMath: readonly [number, number, number];
  center: readonly [number, number, number];
  scale: number;
  span: [number, number, number];
}) {
  const oPt = shiftToThree(originMath, center, scale);
  const xPos = shiftToThree(
    [originMath[0] + span[0], originMath[1], originMath[2]],
    center,
    scale
  );
  const xNeg = shiftToThree(
    [originMath[0] - span[0] * 0.45, originMath[1], originMath[2]],
    center,
    scale
  );
  const yPos = shiftToThree(
    [originMath[0], originMath[1] + span[1], originMath[2]],
    center,
    scale
  );
  const yNeg = shiftToThree(
    [originMath[0], originMath[1] - span[1] * 0.45, originMath[2]],
    center,
    scale
  );
  const zPos = shiftToThree(
    [originMath[0], originMath[1], originMath[2] + span[2]],
    center,
    scale
  );
  const zNeg = shiftToThree(
    [originMath[0], originMath[1], originMath[2] - span[2] * 0.45],
    center,
    scale
  );

  return (
    <group>
      <Line points={[xNeg, xPos]} color="#57534E" lineWidth={1.3} />
      <Line points={[yNeg, yPos]} color="#57534E" lineWidth={1.3} />
      <Line points={[zNeg, zPos]} color="#57534E" lineWidth={1.3} />
      {/* +X maps to Three +X; +Y maps to Three -Z; +Z maps to Three +Y */}
      <AxisArrowHead position={xPos} rotation={[0, 0, -Math.PI / 2]} color="#57534E" />
      <AxisArrowHead position={yPos} rotation={[-Math.PI / 2, 0, 0]} color="#57534E" />
      <AxisArrowHead position={zPos} rotation={[0, 0, 0]} color="#57534E" />

      <mesh position={oPt}>
        <sphereGeometry args={[0.04, 14, 14]} />
        <meshStandardMaterial color="#57534E" roughness={0.5} />
      </mesh>
      <MathHtmlLabel position={[xPos[0] + 0.14, xPos[1], xPos[2]]}>
        <span className="italic">x</span>
      </MathHtmlLabel>
      <MathHtmlLabel position={[yPos[0], yPos[1], yPos[2] - 0.14]}>
        <span className="italic">y</span>
      </MathHtmlLabel>
      <MathHtmlLabel position={[zPos[0], zPos[1] + 0.14, zPos[2]]}>
        <span className="italic">z</span>
      </MathHtmlLabel>
    </group>
  );
}

const COMPASS_16: ReadonlyArray<readonly [number, number]> = Array.from(
  { length: 16 },
  (_, i) => {
    const a = (i * Math.PI * 2) / 16;
    return [Math.cos(a), Math.sin(a)] as const;
  }
);

type LabelBox = readonly [number, number, number, number];

function clampLabelCenter(
  rawX: number,
  rawY: number,
  chipW: number,
  chipH: number,
  w: number,
  h: number
): [number, number] {
  const margin = 8;
  const minX = margin + chipW / 2;
  const maxX = Math.max(minX, w - margin - chipW / 2);
  const minY = margin + chipH / 2;
  const maxY = Math.max(minY, h - margin - chipH / 2);
  return [
    Math.min(maxX, Math.max(minX, rawX)),
    Math.min(maxY, Math.max(minY, rawY)),
  ];
}

function labelBoxGap(b1: LabelBox, b2: LabelBox): number {
  const dx = Math.max(b1[0] - b2[2], b2[0] - b1[2]);
  const dy = Math.max(b1[1] - b2[3], b2[1] - b1[3]);
  if (dx < 0 && dy < 0) return Math.max(dx, dy);
  if (dx >= 0 && dy >= 0) return Math.hypot(dx, dy);
  return Math.max(dx, dy);
}

function pointToSegmentDist2D(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number
): number {
  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy;
  if (lenSq < 1e-6) return Math.hypot(px - ax, py - ay);
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lenSq));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

function computeBarycenterLabelPositions({
  A,
  B,
  C,
  I,
  M,
  hasM,
  preset,
  cameraPose,
  width,
  height,
}: {
  A: readonly [number, number, number];
  B: readonly [number, number, number];
  C: readonly [number, number, number];
  I: readonly [number, number, number];
  M: readonly [number, number, number];
  hasM: boolean;
  preset: WeightPreset;
  cameraPose: CameraPose;
  width: number;
  height: number;
}): {
  A: [number, number, number];
  B: [number, number, number];
  C: [number, number, number];
  I: [number, number, number];
  M: [number, number, number];
} {
  const w = width > 0 ? width : 560;
  const h = height > 0 ? height : 380;

  const tx = cameraPose.target?.[0] ?? 0;
  const ty = cameraPose.target?.[1] ?? 0;
  const tz = cameraPose.target?.[2] ?? 0;
  const aspectFactor =
    w < h ? Math.min(1.32, Math.max(1.1, (h / w) * 1.08)) : 1;

  const cam = new THREE.PerspectiveCamera(36, w / h, 0.1, 1000);
  cam.position.set(
    tx + (cameraPose.position[0] - tx) * aspectFactor,
    ty + (cameraPose.position[1] - ty) * aspectFactor,
    tz + (cameraPose.position[2] - tz) * aspectFactor
  );
  cam.lookAt(tx, ty, tz);
  cam.updateMatrixWorld();
  cam.updateProjectionMatrix();

  const project2D = (pt: readonly [number, number, number]): [number, number, number] => {
    const v = new THREE.Vector3(pt[0], pt[1], pt[2]).project(cam);
    return [(v.x * 0.5 + 0.5) * w, (-v.y * 0.5 + 0.5) * h, v.z];
  };

  const unproject3D = (
    sx: number,
    sy: number,
    ndcZ: number
  ): [number, number, number] => {
    const v = new THREE.Vector3((sx / w) * 2 - 1, -(sy / h) * 2 + 1, ndcZ).unproject(
      cam
    );
    return [v.x, v.y, v.z];
  };

  const pA = project2D(A);
  const pB = project2D(B);
  const pC = project2D(C);
  const pI = project2D(I);
  const pM = project2D(M);

  const xPos = shiftToThree([4.0, 0, 0], BARYCENTER_CENTER, BARYCENTER_SCALE);
  const yPos = shiftToThree([0, 4.3, 0], BARYCENTER_CENTER, BARYCENTER_SCALE);
  const zPos = shiftToThree([0, 0, 3.5], BARYCENTER_CENTER, BARYCENTER_SCALE);
  const pAxisX = project2D([xPos[0] + 0.14, xPos[1], xPos[2]]);
  const pAxisY = project2D([yPos[0], yPos[1], yPos[2] - 0.14]);
  const pAxisZ = project2D([zPos[0], zPos[1] + 0.14, zPos[2]]);

  const spheres: Array<{ id: string; sx: number; sy: number; r: number }> = [
    { id: "ptA", sx: pA[0], sy: pA[1], r: 10 },
    { id: "ptB", sx: pB[0], sy: pB[1], r: 10 },
    { id: "ptC", sx: pC[0], sy: pC[1], r: 10 },
    { id: "ptI", sx: pI[0], sy: pI[1], r: 17 },
  ];
  if (hasM) {
    spheres.push({ id: "ptM", sx: pM[0], sy: pM[1], r: 11 });
  }

  const placed: LabelBox[] = [
    [pAxisX[0] - 12, pAxisX[1] - 12, pAxisX[0] + 12, pAxisX[1] + 12],
    [pAxisY[0] - 12, pAxisY[1] - 12, pAxisY[0] + 12, pAxisY[1] + 12],
    [pAxisZ[0] - 12, pAxisZ[1] - 12, pAxisZ[0] + 12, pAxisZ[1] + 12],
  ];

  const iWidth = preset === "tdm" ? 132 : preset === "mid" ? 120 : 106;
  const mDx = pM[0] - pI[0];
  const mDy = pM[1] - pI[1];
  const mLen = Math.hypot(mDx, mDy) || 1;
  const mUx = mDx / mLen;
  const mUy = mDy / mLen;

  const specs: Array<{
    id: "C" | "A" | "B" | "I" | "M";
    selfSphere: string;
    p2: [number, number, number];
    sz: readonly [number, number];
    rSelf: number;
    pref: readonly [number, number];
    dirs: ReadonlyArray<readonly [number, number]>;
  }> = [
    {
      id: "C",
      selfSphere: "ptC",
      p2: pC,
      sz: [70, 24],
      rSelf: 10,
      pref: [-0.92, -0.38],
      dirs: [[-1, -0.38], [-1, 0], [-0.85, -0.6], [-1, 0.38], ...COMPASS_16],
    },
    {
      id: "A",
      selfSphere: "ptA",
      p2: pA,
      sz: [64, 24],
      rSelf: 10,
      pref: [0.95, 0.25],
      dirs: [[1, 0.25], [1, -0.25], [0.85, 0.65], ...COMPASS_16],
    },
    {
      id: "B",
      selfSphere: "ptB",
      p2: pB,
      sz: [70, 24],
      rSelf: 10,
      pref: [0.75, 0.65],
      dirs: [[1, 0.35], [0.6, 0.9], [0, 1], [-0.7, 0.85], ...COMPASS_16],
    },
    {
      id: "I",
      selfSphere: "ptI",
      p2: pI,
      sz: [iWidth, 24],
      rSelf: 17,
      pref: [0.8, 0.45],
      dirs: [
        [0.9, 0.5],
        [0.9, -0.5],
        [0, 1],
        [0, -1],
        [-0.9, 0.5],
        [-0.9, -0.5],
        ...COMPASS_16,
      ],
    },
    {
      id: "M",
      selfSphere: hasM ? "ptM" : "ptI",
      p2: hasM ? pM : pI,
      sz: hasM ? [102, 24] : [142, 24],
      rSelf: hasM ? 11 : 17,
      pref: hasM ? [mUx, mUy] : [0, -1],
      dirs: hasM
        ? [
            [mUx, mUy],
            [mUx * 0.8 - mUy * 0.6, mUy * 0.8 + mUx * 0.6],
            [mUx * 0.8 + mUy * 0.6, mUy * 0.8 - mUx * 0.6],
            ...COMPASS_16,
          ]
        : [[0, -1], [0, 1], [-0.9, -0.6], [0.9, -0.6], ...COMPASS_16],
    },
  ];

  const out: Record<"A" | "B" | "C" | "I" | "M", [number, number, number]> = {
    A: [A[0], A[1], A[2]],
    B: [B[0], B[1], B[2]],
    C: [C[0], C[1], C[2]],
    I: [I[0], I[1], I[2]],
    M: [M[0], M[1], M[2]],
  };

  for (const sp of specs) {
    let bestScore = -Infinity;
    let bestCenter: [number, number] = [sp.p2[0], sp.p2[1]];
    let bestBox: LabelBox = [0, 0, 0, 0];

    const pLen = Math.hypot(sp.pref[0], sp.pref[1]) || 1;
    const pUx = sp.pref[0] / pLen;
    const pUy = sp.pref[1] / pLen;

    for (const [dxRaw, dyRaw] of sp.dirs) {
      const dLen = Math.hypot(dxRaw, dyRaw) || 1;
      const ux = dxRaw / dLen;
      const uy = dyRaw / dLen;
      const align = ux * pUx + uy * pUy;

      for (const pad of [8, 14, 22, 32, 44, 58]) {
        const needX =
          Math.abs(ux) > 0.05
            ? (sp.sz[0] / 2 + sp.rSelf + pad) / Math.abs(ux)
            : Infinity;
        const needY =
          Math.abs(uy) > 0.05
            ? (sp.sz[1] / 2 + sp.rSelf + pad) / Math.abs(uy)
            : Infinity;
        const dist = Math.min(needX, needY);
        const rawX = sp.p2[0] + ux * dist;
        const rawY = sp.p2[1] + uy * dist;
        const [cx, cy] = clampLabelCenter(rawX, rawY, sp.sz[0], sp.sz[1], w, h);
        const box: LabelBox = [
          cx - sp.sz[0] / 2,
          cy - sp.sz[1] / 2,
          cx + sp.sz[0] / 2,
          cy + sp.sz[1] / 2,
        ];

        let minLabelGap = Infinity;
        for (const pb of placed) {
          minLabelGap = Math.min(minLabelGap, labelBoxGap(box, pb));
        }

        let minSphereGap = Infinity;
        let lineCrossPenalty = 0;
        for (const s of spheres) {
          const sb: LabelBox = [s.sx - s.r, s.sy - s.r, s.sx + s.r, s.sy + s.r];
          minSphereGap = Math.min(minSphereGap, labelBoxGap(box, sb));
          if (s.id !== sp.selfSphere) {
            const dSeg = pointToSegmentDist2D(s.sx, s.sy, sp.p2[0], sp.p2[1], cx, cy);
            if (dSeg < s.r + 6) {
              lineCrossPenalty += (s.r + 6 - dSeg) * 10;
            }
          }
        }

        const anchorDist = Math.hypot(cx - sp.p2[0], cy - sp.p2[1]);
        const clampPenalty = Math.hypot(cx - rawX, cy - rawY) * 3.0;
        const labelPenalty = minLabelGap < 10 ? (10 - minLabelGap) * 450 : 0;
        const spherePenalty = minSphereGap < 8 ? (8 - minSphereGap) * 450 : 0;
        const score =
          Math.min(minLabelGap, 14) * 3.5 +
          Math.min(minSphereGap, 12) * 3.0 +
          align * 8.0 -
          anchorDist * 0.45 -
          lineCrossPenalty -
          clampPenalty -
          labelPenalty -
          spherePenalty;

        if (score > bestScore) {
          bestScore = score;
          bestCenter = [cx, cy];
          bestBox = box;
        }
      }
    }

    placed.push(bestBox);
    out[sp.id] = unproject3D(bestCenter[0], bestCenter[1], sp.p2[2]);
  }

  return out;
}

function BarycenterModeGroup({
  preset,
  mOffset,
  cameraPose,
}: {
  preset: WeightPreset;
  mOffset: number;
  cameraPose: CameraPose;
}) {
  const size = useThree((s) => s.size);
  const { a, b, c } = getPresetWeights(preset);
  const k = a + b + c;
  const isMin = k > 0;
  const accentColor = isMin ? "#047857" : "#C96442";
  const softAccent = isMin ? "#059669" : "#9A4326";

  const { IMath, MMath } = useMemo(() => {
    const iCoord: [number, number, number] = [
      (a * BARYCENTER_PTS.A[0] + b * BARYCENTER_PTS.B[0] + c * BARYCENTER_PTS.C[0]) / k,
      (a * BARYCENTER_PTS.A[1] + b * BARYCENTER_PTS.B[1] + c * BARYCENTER_PTS.C[1]) / k,
      (a * BARYCENTER_PTS.A[2] + b * BARYCENTER_PTS.B[2] + c * BARYCENTER_PTS.C[2]) / k,
    ];

    // Interactive movable point M orbiting/offset from I using exact Euclidean radius
    const angle = mOffset * Math.PI * 1.35 + 0.55;
    const radiusMath =
      Math.abs(mOffset) < 0.06
        ? 0
        : Math.round((1.15 + Math.abs(mOffset) * 0.9) * 100) / 100;
    const rawDir: [number, number, number] = [
      Math.cos(angle),
      Math.sin(angle) * 0.75,
      0.55 * Math.sin(angle * 1.2),
    ];
    const dirLen = Math.hypot(rawDir[0], rawDir[1], rawDir[2]) || 1;
    const mCoord: [number, number, number] = [
      iCoord[0] + (radiusMath * rawDir[0]) / dirLen,
      iCoord[1] + (radiusMath * rawDir[1]) / dirLen,
      iCoord[2] + (radiusMath * rawDir[2]) / dirLen,
    ];

    return { IMath: iCoord, MMath: mCoord };
  }, [a, b, c, k, mOffset]);

  const A = useMemo(
    () => shiftToThree(BARYCENTER_PTS.A, BARYCENTER_CENTER, BARYCENTER_SCALE),
    []
  );
  const B = useMemo(
    () => shiftToThree(BARYCENTER_PTS.B, BARYCENTER_CENTER, BARYCENTER_SCALE),
    []
  );
  const C = useMemo(
    () => shiftToThree(BARYCENTER_PTS.C, BARYCENTER_CENTER, BARYCENTER_SCALE),
    []
  );
  const I = useMemo(
    () => shiftToThree(IMath, BARYCENTER_CENTER, BARYCENTER_SCALE),
    [IMath]
  );
  const M = useMemo(
    () => shiftToThree(MMath, BARYCENTER_CENTER, BARYCENTER_SCALE),
    [MMath]
  );

  const triGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const vertices = new Float32Array([
      A[0], A[1], A[2],
      B[0], B[1], B[2],
      C[0], C[1], C[2],
    ]);
    g.setAttribute("position", new THREE.BufferAttribute(vertices, 3));
    g.computeVertexNormals();
    return g;
  }, [A, B, C]);

  useEffect(() => {
    return () => {
      triGeo.dispose();
    };
  }, [triGeo]);

  const miDist = Math.hypot(
    MMath[0] - IMath[0],
    MMath[1] - IMath[1],
    MMath[2] - IMath[2]
  );

  const hasM = miDist > 0.05;
  const camPx = cameraPose.position[0];
  const camPy = cameraPose.position[1];
  const camPz = cameraPose.position[2];
  const camTx = cameraPose.target?.[0] ?? 0;
  const camTy = cameraPose.target?.[1] ?? 0;
  const camTz = cameraPose.target?.[2] ?? 0;

  const labelPos = useMemo(
    () =>
      computeBarycenterLabelPositions({
        A,
        B,
        C,
        I,
        M,
        hasM,
        preset,
        cameraPose: {
          position: [camPx, camPy, camPz],
          target: [camTx, camTy, camTz],
        },
        width: size.width,
        height: size.height,
      }),
    [A, B, C, I, M, hasM, preset, camPx, camPy, camPz, camTx, camTy, camTz, size.width, size.height]
  );

  return (
    <group>
      <OxyzAxes originMath={[0, 0, 0]} center={BARYCENTER_CENTER} scale={BARYCENTER_SCALE} span={[4.0, 4.3, 3.5]} />

      {/* Reference grid at z = -2 */}
      <gridHelper
        args={[4.6, 10, "#D6D0C4", "#E6E2D8"]}
        position={[0, shiftToThree([0, 0, -2.2], BARYCENTER_CENTER, BARYCENTER_SCALE)[1], 0]}
      />

      {/* Triangle ABC surface & edges */}
      <mesh geometry={triGeo}>
        <meshStandardMaterial
          color="#FFFFFF"
          transparent
          opacity={0.55}
          roughness={0.65}
          side={THREE.DoubleSide}
        />
      </mesh>
      <Line points={[A, B, C, A]} color="#141413" lineWidth={2.0} />

      {/* Dashed vectors from I to A, B, C */}
      <Line points={[I, A]} color={softAccent} lineWidth={1.6} dashed dashSize={0.14} gapSize={0.09} />
      <Line points={[I, B]} color={softAccent} lineWidth={1.6} dashed dashSize={0.14} gapSize={0.09} />
      <Line points={[I, C]} color={softAccent} lineWidth={1.6} dashed dashSize={0.14} gapSize={0.09} />

      {/* Vertices A, B, C */}
      {([
        { key: "A", pt: A, raw: BARYCENTER_PTS.A, lblPos: labelPos.A },
        { key: "B", pt: B, raw: BARYCENTER_PTS.B, lblPos: labelPos.B },
        { key: "C", pt: C, raw: BARYCENTER_PTS.C, lblPos: labelPos.C },
      ] as const).map((v) => (
        <group key={v.key}>
          <mesh position={v.pt}>
            <sphereGeometry args={[0.072, 20, 20]} />
            <meshStandardMaterial color="#141413" roughness={0.35} />
          </mesh>
          <MathHtmlLabel position={v.lblPos}>
            <span className="italic font-semibold">{v.key}</span>
            <span className="text-[#57534E]">({v.raw[0]};{v.raw[1]};{v.raw[2]})</span>
          </MathHtmlLabel>
        </group>
      ))}

      {/* Glowing sphere at Barycenter I */}
      <mesh position={I}>
        <sphereGeometry args={[0.105, 24, 24]} />
        <meshStandardMaterial
          color={accentColor}
          emissive={accentColor}
          emissiveIntensity={0.4}
          roughness={0.22}
          metalness={0.2}
        />
      </mesh>
      <mesh position={I}>
        <sphereGeometry args={[0.165, 20, 20]} />
        <meshBasicMaterial color={accentColor} transparent opacity={0.16} />
      </mesh>
      <MathHtmlLabel position={labelPos.I}>
        <span className="font-bold" style={{ color: accentColor }}>
          I({vnNum(IMath[0], 2)}; {vnNum(IMath[1], 2)}; {vnNum(IMath[2], 2)})
        </span>
      </MathHtmlLabel>

      {/* Movable Point M + MI distance indicator */}
      {hasM ? (
        <group>
          <Line points={[I, M]} color="#C96442" lineWidth={2.1} dashed dashSize={0.1} gapSize={0.07} />
          <mesh position={M}>
            <sphereGeometry args={[0.082, 20, 20]} />
            <meshStandardMaterial color="#C96442" roughness={0.28} metalness={0.18} />
          </mesh>
          <mesh position={I} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[miDist * BARYCENTER_SCALE - 0.015, miDist * BARYCENTER_SCALE + 0.015, 64]} />
            <meshBasicMaterial color={accentColor} transparent opacity={0.32} side={THREE.DoubleSide} />
          </mesh>
          <MathHtmlLabel position={labelPos.M}>
            <span className="font-semibold text-[#9A4326]">
              M · MI = {vnNum(miDist, 2)}
            </span>
          </MathHtmlLabel>
        </group>
      ) : (
        <MathHtmlLabel position={labelPos.M}>
          <span className="font-semibold" style={{ color: accentColor }}>
            M ≡ I ({isMin ? "T đạt GTNN" : "T đạt GTLN"})
          </span>
        </MathHtmlLabel>
      )}
    </group>
  );
}

function BalloonsModeGroup({ t }: { t: number }) {
  const xStart: [number, number, number] = [4, 3, 7];
  const xEnd: [number, number, number] = [-11, 3, 7];
  const yStart: [number, number, number] = [-3, -2, 3];
  const yEnd: [number, number, number] = [-3, 5.5, 3];

  const xCurr: [number, number, number] = [4 - 30 * t, 3, 7];
  const yCurr: [number, number, number] = [-3, -2 + 15 * t, 3];

  const tMin = 19 / 75;
  const xOpt: [number, number, number] = [4 - 30 * tMin, 3, 7];
  const yOpt: [number, number, number] = [-3, -2 + 15 * tMin, 3];

  const xS3 = shiftToThree(xStart, BALLOON_CENTER, BALLOON_SCALE);
  const xE3 = shiftToThree(xEnd, BALLOON_CENTER, BALLOON_SCALE);
  const yS3 = shiftToThree(yStart, BALLOON_CENTER, BALLOON_SCALE);
  const yE3 = shiftToThree(yEnd, BALLOON_CENTER, BALLOON_SCALE);
  const xC3 = shiftToThree(xCurr, BALLOON_CENTER, BALLOON_SCALE);
  const yC3 = shiftToThree(yCurr, BALLOON_CENTER, BALLOON_SCALE);
  const xO3 = shiftToThree(xOpt, BALLOON_CENTER, BALLOON_SCALE);
  const yO3 = shiftToThree(yOpt, BALLOON_CENTER, BALLOON_SCALE);

  const xGround = shiftToThree([xCurr[0], xCurr[1], 0], BALLOON_CENTER, BALLOON_SCALE);
  const yGround = shiftToThree([yCurr[0], yCurr[1], 0], BALLOON_CENTER, BALLOON_SCALE);
  const groundY = shiftToThree([0, 0, 0], BALLOON_CENTER, BALLOON_SCALE)[1];

  const dist = Math.hypot(
    xCurr[0] - yCurr[0],
    xCurr[1] - yCurr[1],
    xCurr[2] - yCurr[2]
  );
  const isNearMin = Math.abs(t - tMin) < 0.02;

  const midXY: [number, number, number] = [
    (xC3[0] + yC3[0]) / 2 + 0.52,
    (xC3[1] + yC3[1]) / 2 + 0.24,
    (xC3[2] + yC3[2]) / 2,
  ];

  return (
    <group>
      {/* Ground plane grid z = 0 */}
      <gridHelper args={[5.2, 10, "#D6D0C4", "#E6E2D8"]} position={[0, groundY, 0]} />
      <OxyzAxes originMath={[0, 0, 0]} center={BALLOON_CENTER} scale={BALLOON_SCALE} span={[4.8, 4.8, 10.6]} />

      {/* Trajectory X(t) — north */}
      <Line points={[xS3, xE3]} color="#047857" lineWidth={2.2} />
      <AxisArrowHead position={xE3} rotation={[0, 0, Math.PI / 2]} color="#047857" />

      {/* Trajectory Y(t) — east */}
      <Line points={[yS3, yE3]} color="#C96442" lineWidth={2.2} />
      <AxisArrowHead position={yE3} rotation={[-Math.PI / 2, 0, 0]} color="#C96442" />

      {/* Optimal XY_min reference */}
      <Line points={[xO3, yO3]} color="#78716C" lineWidth={1.2} dashed dashSize={0.08} gapSize={0.07} />

      {/* Altitude drop lines to ground z = 0 */}
      <Line points={[xC3, xGround]} color="#059669" lineWidth={1.1} dashed dashSize={0.09} gapSize={0.07} />
      <Line points={[yC3, yGround]} color="#C96442" lineWidth={1.1} dashed dashSize={0.09} gapSize={0.07} />

      {/* Active segment XY(t) */}
      <Line
        points={[xC3, yC3]}
        color={isNearMin ? "#047857" : "#141413"}
        lineWidth={isNearMin ? 3.0 : 2.0}
      />

      {/* Balloon X(t) */}
      <mesh position={xC3}>
        <sphereGeometry args={[0.12, 22, 22]} />
        <meshStandardMaterial color="#047857" roughness={0.28} metalness={0.2} />
      </mesh>
      <MathHtmlLabel position={[xC3[0] - 0.52, xC3[1] + 0.12, xC3[2]]}>
        <span className="font-semibold text-[#065F46]">
          X({vnNum(xCurr[0], 2)}; {xCurr[1]}; {xCurr[2]})
        </span>
      </MathHtmlLabel>

      {/* Balloon Y(t) */}
      <mesh position={yC3}>
        <sphereGeometry args={[0.12, 22, 22]} />
        <meshStandardMaterial color="#C96442" roughness={0.28} metalness={0.2} />
      </mesh>
      <MathHtmlLabel position={[yC3[0] - 0.08, yC3[1] - 0.34, yC3[2] + 0.12]}>
        <span className="font-semibold text-[#9A4326]">
          Y({yCurr[0]}; {vnNum(yCurr[1], 2)}; {yCurr[2]})
        </span>
      </MathHtmlLabel>

      {/* Distance readout badge on XY segment */}
      <MathHtmlLabel position={midXY}>
        <span className={`font-mono font-bold ${isNearMin ? "text-[#047857]" : "text-[#141413]"}`}>
          XY = {vnNum(dist, 2)} km{isNearMin ? " (Nhỏ nhất)" : ""}
        </span>
      </MathHtmlLabel>
    </group>
  );
}

function PyramidModeGroup() {
  const AMath: [number, number, number] = [0, 0, 0];
  const BMath: [number, number, number] = [1, 0, 0];
  const CMath: [number, number, number] = [0, Math.SQRT2, 0];
  const SMath: [number, number, number] = [0, 0, 1];
  // Plane x + y/sqrt(2) + z = 1 => foot of perpendicular from A(0,0,0) is H = (2/5, sqrt(2)/5, 2/5)
  const HMath: [number, number, number] = [0.4, Math.SQRT2 * 0.2, 0.4];

  const A = shiftToThree(AMath, PYRAMID_CENTER, PYRAMID_SCALE);
  const B = shiftToThree(BMath, PYRAMID_CENTER, PYRAMID_SCALE);
  const C = shiftToThree(CMath, PYRAMID_CENTER, PYRAMID_SCALE);
  const S = shiftToThree(SMath, PYRAMID_CENTER, PYRAMID_SCALE);
  const H = shiftToThree(HMath, PYRAMID_CENTER, PYRAMID_SCALE);

  // Right-angle marker at H perpendicular to AH and lying inside plane (SBC)
  const { sbcGeo, rightAnglePts } = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const verts = new Float32Array([
      S[0], S[1], S[2],
      B[0], B[1], B[2],
      C[0], C[1], C[2],
    ]);
    g.setAttribute("position", new THREE.BufferAttribute(verts, 3));
    g.computeVertexNormals();

    const vA = new THREE.Vector3(...A);
    const vH = new THREE.Vector3(...H);
    const vS = new THREE.Vector3(...S);
    const dirHA = vA.clone().sub(vH).normalize().multiplyScalar(0.18);
    const dirHS = vS.clone().sub(vH).normalize().multiplyScalar(0.18);
    const p1 = vH.clone().add(dirHA);
    const p2 = vH.clone().add(dirHA).add(dirHS);
    const p3 = vH.clone().add(dirHS);
    return {
      sbcGeo: g,
      rightAnglePts: [
        [p1.x, p1.y, p1.z],
        [p2.x, p2.y, p2.z],
        [p3.x, p3.y, p3.z],
      ] as [number, number, number][],
    };
  }, [A, B, C, S, H]);

  useEffect(() => {
    return () => {
      sbcGeo.dispose();
    };
  }, [sbcGeo]);

  // Right-angle markers at A for AB perp AC, AB perp AS, AC perp AS
  const mk = 0.14 * PYRAMID_SCALE;
  const rAB_AC: [number, number, number][] = [
    [A[0] + mk, A[1], A[2]],
    [A[0] + mk, A[1], A[2] - mk],
    [A[0], A[1], A[2] - mk],
  ];
  const rAB_AS: [number, number, number][] = [
    [A[0] + mk, A[1], A[2]],
    [A[0] + mk, A[1] + mk, A[2]],
    [A[0], A[1] + mk, A[2]],
  ];

  return (
    <group>
      <gridHelper args={[4.4, 8, "#D6D0C4", "#E6E2D8"]} position={[0, A[1] - 0.01, 0]} />

      {/* Translucent intercept plane (SBC) */}
      <mesh geometry={sbcGeo}>
        <meshStandardMaterial
          color="#059669"
          transparent
          opacity={0.28}
          roughness={0.45}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Trihedral edges from A */}
      <Line points={[A, B]} color="#141413" lineWidth={2.2} />
      <Line points={[A, C]} color="#141413" lineWidth={2.2} />
      <Line points={[A, S]} color="#141413" lineWidth={2.2} />

      {/* Intercept triangle (SBC) edges */}
      <Line points={[S, B, C, S]} color="#047857" lineWidth={2.2} />

      {/* Right-angle markers at corner A */}
      <Line points={rAB_AC} color="#57534E" lineWidth={1.3} />
      <Line points={rAB_AS} color="#57534E" lineWidth={1.3} />

      {/* Altitude AH perp (SBC) */}
      <Line points={[A, H]} color="#C96442" lineWidth={2.8} />
      <Line points={rightAnglePts} color="#C96442" lineWidth={1.6} />

      {/* Vertices & Labels */}
      {([
        { key: "A(0;0;0)", pt: A, off: [-0.22, -0.16, 0.16] },
        { key: "B(a;0;0)", pt: B, off: [0.22, -0.16, 0.12] },
        { key: "C(0;a√2;0)", pt: C, off: [-0.28, 0.14, -0.28] },
        { key: "S(0;0;a)", pt: S, off: [-0.12, 0.22, 0] },
      ] as const).map((v) => (
        <group key={v.key}>
          <mesh position={v.pt}>
            <sphereGeometry args={[0.068, 18, 18]} />
            <meshStandardMaterial color="#141413" roughness={0.35} />
          </mesh>
          <MathHtmlLabel position={[v.pt[0] + v.off[0], v.pt[1] + v.off[1], v.pt[2] + v.off[2]]}>
            <span className="font-semibold">{v.key}</span>
          </MathHtmlLabel>
        </group>
      ))}

      <mesh position={H}>
        <sphereGeometry args={[0.082, 20, 20]} />
        <meshStandardMaterial color="#C96442" emissive="#C96442" emissiveIntensity={0.3} roughness={0.28} />
      </mesh>
      <MathHtmlLabel position={[H[0] + 0.44, H[1] + 0.06, H[2] + 0.36]}>
        <span className="font-bold text-[#9A4326]">H · d = a√10 / 5</span>
      </MathHtmlLabel>
    </group>
  );
}

export function BarycenterOxyz3DScene({
  mode,
  preset,
  mOffset,
  t,
  cameraPose,
  resetNonce,
  isVisible,
  reducedMotion,
}: BarycenterOxyz3DSceneProps) {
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
      shadowY={mode === "pyramid" ? -0.78 : -1.45}
      showContactShadow={true}
    >
      <DemandInvalidator deps={[mode, preset, mOffset, t, cameraPose]} />
      {mode === "barycenter" && (
        <BarycenterModeGroup preset={preset} mOffset={mOffset} cameraPose={cameraPose} />
      )}
      {mode === "balloons" && <BalloonsModeGroup t={t} />}
      {mode === "pyramid" && <PyramidModeGroup />}
    </StudioCanvasShell>
  );
}
