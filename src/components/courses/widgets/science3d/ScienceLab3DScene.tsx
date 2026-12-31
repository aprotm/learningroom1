"use client";

import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { Edges, Line } from "@react-three/drei";
import {
  MathHtmlLabel,
  StudioCanvasShell,
  type CameraPose,
} from "../math3d/StudioCanvasShell";
import { vnNum } from "../svgMathShared";

export type ScienceLabKey = "li" | "hoa" | "sinh";
export type MoleculeKey = "ch4" | "h2o" | "co2";
export type BasePairKey = "AT" | "GC";

export interface ScienceLab3DSceneProps {
  activeLab: ScienceLabKey;
  velocity: number;
  molecule: MoleculeKey;
  selectedBasePair: BasePairKey;
  onSelectBasePair?: (pair: BasePairKey) => void;
  isVisible: boolean;
  reducedMotion: boolean;
  cameraPreset: string;
  resetNonce: number;
}

const CAMERA_POSES: Record<ScienceLabKey, Record<string, CameraPose>> = {
  li: {
    iso: { position: [4.2, 2.2, 4.8], target: [0.15, 0.05, 0] },
    front: { position: [0.15, 0.65, 5.7], target: [0.15, 0.05, 0] },
  },
  hoa: {
    iso: { position: [3.6, 2.2, 4.2], target: [0, 0.1, 0] },
    front: { position: [0, 0.65, 5.1], target: [0, 0.1, 0] },
  },
  sinh: {
    iso: { position: [4.1, 1.9, 4.5], target: [0, 0, 0] },
    front: { position: [0, 0.3, 5.6], target: [0, 0, 0] },
  },
};

function DemandInvalidator({
  depsKey,
}: {
  depsKey: string;
}) {
  const { invalidate } = useThree();
  useEffect(() => {
    invalidate();
  }, [depsKey, invalidate]);
  return null;
}

/* ============================================================================
 * 1. VAT LI (li): 3D Harmonic Spring-Mass Oscillator & Energy Split
 * ========================================================================== */
function PhysicsSpringOscillator({
  velocity,
  reducedMotion,
}: {
  velocity: number;
  reducedMotion: boolean;
}) {
  const springGroupRef = useRef<THREE.Group>(null);
  const massGroupRef = useRef<THREE.Group>(null);
  const arrowGroupRef = useRef<THREE.Group>(null);
  const kineticBarRef = useRef<THREE.Mesh>(null);
  const potentialBarRef = useRef<THREE.Mesh>(null);
  const phaseRef = useRef(0);

  const massKg = 0.5;
  const maxKineticJ = 0.5 * massKg * velocity * velocity;
  const normEnergyScale = (velocity / 30) * (velocity / 30);
  const maxBarHeight = 2.05;
  const totalEnergyHeight = Math.max(0.22, maxBarHeight * normEnergyScale);

  // Unit-length helical spring geometry from y = 0 down to y = -1
  const unitSpringGeom = useMemo(() => {
    const turns = 9;
    const segments = 160;
    const radius = 0.2;
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const angle = t * turns * Math.PI * 2;
      // Smoothly taper top & bottom straight lead-ins
      const taper = t < 0.06 ? t / 0.06 : t > 0.94 ? (1 - t) / 0.06 : 1;
      pts.push(
        new THREE.Vector3(
          Math.cos(angle) * radius * taper,
          -t,
          Math.sin(angle) * radius * taper
        )
      );
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    return new THREE.TubeGeometry(curve, 160, 0.026, 8, false);
  }, []);

  // Unit box translated so y=0 is bottom face (grows upward cleanly on scale.y)
  const unitUpBarGeom = useMemo(() => {
    const g = new THREE.BoxGeometry(0.28, 1, 0.28);
    g.translate(0, 0.5, 0);
    return g;
  }, []);

  useEffect(() => {
    return () => {
      unitSpringGeom.dispose();
      unitUpBarGeom.dispose();
    };
  }, [unitSpringGeom, unitUpBarGeom]);

  const anchorY = 1.38;
  const equilibriumY = -0.08;
  const amplitude = 0.22 + ((velocity - 10) / 20) * 0.44;
  const baseFloorY = -1.42;

  const applyInstantState = (phase: number) => {
    const disp = reducedMotion ? 0 : amplitude * Math.sin(phase);
    const vRatio = reducedMotion ? 1 : Math.cos(phase);
    const kFrac = vRatio * vRatio;
    const pFrac = 1 - kFrac;

    const currentMassY = equilibriumY - disp;
    const springLen = Math.max(0.35, anchorY - (currentMassY + 0.21));

    if (springGroupRef.current) {
      springGroupRef.current.scale.set(1, springLen, 1);
    }
    if (massGroupRef.current) {
      massGroupRef.current.position.y = currentMassY;
    }
    if (arrowGroupRef.current) {
      const arrowScale = Math.max(0.18, Math.abs(vRatio) * (0.45 + (velocity - 10) / 35));
      arrowGroupRef.current.scale.set(1, arrowScale, 1);
      arrowGroupRef.current.rotation.z = vRatio >= 0 ? 0 : Math.PI;
    }
    if (kineticBarRef.current) {
      kineticBarRef.current.scale.y = Math.max(0.02, totalEnergyHeight * kFrac);
    }
    if (potentialBarRef.current) {
      potentialBarRef.current.scale.y = Math.max(0.02, totalEnergyHeight * pFrac);
    }
  };

  useEffect(() => {
    applyInstantState(phaseRef.current);
  });

  useFrame((_, delta) => {
    if (reducedMotion) {
      applyInstantState(0);
      return;
    }
    const dt = Math.min(delta, 0.05);
    const omega = 2.4 + ((velocity - 10) / 20) * 1.1;
    phaseRef.current += dt * omega;
    applyInstantState(phaseRef.current);
  });

  return (
    <group position={[0, 0, 0]}>
      {/* Studio Base Plate */}
      <mesh position={[0.15, baseFloorY - 0.06, 0]} receiveShadow>
        <boxGeometry args={[3.7, 0.12, 1.7]} />
        <meshStandardMaterial color="#E6E2D8" roughness={0.65} />
        <Edges threshold={15} color="#78716C" />
      </mesh>

      {/* Stand Vertical Pillar & Top Arm */}
      <mesh position={[-1.35, 0.02, 0]}>
        <boxGeometry args={[0.12, 2.95, 0.12]} />
        <meshStandardMaterial color="#292524" roughness={0.45} metalness={0.15} />
      </mesh>
      <mesh position={[-0.78, 1.44, 0]}>
        <boxGeometry args={[1.28, 0.12, 0.16]} />
        <meshStandardMaterial color="#292524" roughness={0.45} metalness={0.15} />
      </mesh>

      {/* Equilibrium Reference Line & Marker */}
      <Line
        points={[
          [-1.15, equilibriumY, 0],
          [0.52, equilibriumY, 0],
        ]}
        color="#78716C"
        lineWidth={1.4}
        dashed
        dashSize={0.09}
        gapSize={0.06}
      />

      {/* Helical Spring */}
      <group ref={springGroupRef} position={[-0.3, anchorY, 0]}>
        <mesh geometry={unitSpringGeom}>
          <meshStandardMaterial color="#57534E" roughness={0.32} metalness={0.48} />
        </mesh>
      </group>

      {/* Oscillating Mass Block m = 0,5 kg */}
      <group ref={massGroupRef} position={[-0.3, equilibriumY, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.56, 0.42, 0.56]} />
          <meshStandardMaterial color="#047857" roughness={0.38} metalness={0.08} />
          <Edges threshold={15} color="#065F46" />
        </mesh>

        {/* Instantaneous Velocity Vector Arrow */}
        <group ref={arrowGroupRef} position={[0.45, 0, 0]}>
          <mesh position={[0, 0.34, 0]}>
            <cylinderGeometry args={[0.028, 0.028, 0.68, 12]} />
            <meshStandardMaterial color="#C96442" roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.74, 0]}>
            <coneGeometry args={[0.075, 0.18, 14]} />
            <meshStandardMaterial color="#C96442" roughness={0.35} />
          </mesh>
        </group>

        <MathHtmlLabel position={[0.78, -0.14, 0]}>
          <span>m = 0,5 kg</span>
        </MathHtmlLabel>
      </group>

      <MathHtmlLabel position={[-1.08, equilibriumY + 0.18, 0]}>
        <span>VTCB (O)</span>
      </MathHtmlLabel>

      {/* Energy Split Bar Columns on the Right */}
      <group position={[1.1, baseFloorY, 0]}>
        {/* Guide Ceiling Line for Total Mechanical Energy W */}
        <Line
          points={[
            [-0.25, totalEnergyHeight, 0],
            [0.7, totalEnergyHeight, 0],
          ]}
          color="#141413"
          lineWidth={1.2}
          dashed
          dashSize={0.07}
          gapSize={0.05}
        />

        {/* Kinetic Energy Bar (W_đ) */}
        <mesh ref={kineticBarRef} position={[0, 0, 0]} geometry={unitUpBarGeom}>
          <meshStandardMaterial color="#059669" roughness={0.36} />
          <Edges threshold={15} color="#065F46" />
        </mesh>

        {/* Potential Energy Bar (W_t) */}
        <mesh ref={potentialBarRef} position={[0.46, 0, 0]} geometry={unitUpBarGeom}>
          <meshStandardMaterial color="#C96442" roughness={0.36} />
          <Edges threshold={15} color="#9A4326" />
        </mesh>

        <MathHtmlLabel position={[0.23, totalEnergyHeight + 0.24, 0]}>
          <span>W = {vnNum(maxKineticJ, 1)} J</span>
        </MathHtmlLabel>
      </group>
    </group>
  );
}

/* ============================================================================
 * 2. HOA HOC (hoa): 3D Ball-and-Stick Molecular Geometry Switcher
 * ========================================================================== */
interface AtomSpec {
  id: string;
  element: "C" | "H" | "O";
  pos: [number, number, number];
  radius: number;
  color: string;
  edgeColor: string;
}

interface BondSpec {
  from: [number, number, number];
  to: [number, number, number];
  order: 1 | 2;
}

function BondCylinder({
  from,
  to,
  offset = [0, 0, 0],
}: {
  from: [number, number, number];
  to: [number, number, number];
  offset?: [number, number, number];
}) {
  const { midpoint, length, quaternion } = useMemo(() => {
    const a = new THREE.Vector3(
      from[0] + offset[0],
      from[1] + offset[1],
      from[2] + offset[2]
    );
    const b = new THREE.Vector3(
      to[0] + offset[0],
      to[1] + offset[1],
      to[2] + offset[2]
    );
    const dir = new THREE.Vector3().subVectors(b, a);
    const len = dir.length();
    const mid = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);
    const quat = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      dir.clone().normalize()
    );
    return { midpoint: mid, length: len, quaternion: quat };
  }, [from, to, offset]);

  return (
    <mesh position={midpoint} quaternion={quaternion}>
      <cylinderGeometry args={[0.055, 0.055, length, 16]} />
      <meshStandardMaterial color="#57534E" roughness={0.42} metalness={0.18} />
    </mesh>
  );
}

function ChemistryMolecule({ molecule }: { molecule: MoleculeKey }) {
  const data = useMemo(() => {
    const centerY = 0.15;

    if (molecule === "ch4") {
      const bondLen = 1.38;
      const dirs: [number, number, number][] = [
        [0, 1, 0],
        [Math.sqrt(8 / 9), -1 / 3, 0],
        [-Math.sqrt(2 / 9), -1 / 3, Math.sqrt(2 / 3)],
        [-Math.sqrt(2 / 9), -1 / 3, -Math.sqrt(2 / 3)],
      ];
      const cPos: [number, number, number] = [0, centerY, 0];
      const atoms: AtomSpec[] = [
        {
          id: "C",
          element: "C",
          pos: cPos,
          radius: 0.35,
          color: "#141413",
          edgeColor: "#292524",
        },
        ...dirs.map((d, idx) => ({
          id: `H${idx + 1}`,
          element: "H" as const,
          pos: [
            d[0] * bondLen,
            centerY + d[1] * bondLen,
            d[2] * bondLen,
          ] as [number, number, number],
          radius: 0.21,
          color: "#FAF9F5",
          edgeColor: "#78716C",
        })),
      ];
      const bonds: BondSpec[] = dirs.map((d) => ({
        from: cPos,
        to: [d[0] * bondLen, centerY + d[1] * bondLen, d[2] * bondLen],
        order: 1,
      }));

      // Angle arc between dirs[1] and dirs[2] (109.47 deg) in lower-right-front quadrant
      const vA = new THREE.Vector3(...dirs[1]).normalize();
      const vB = new THREE.Vector3(...dirs[2]).normalize();
      const arcPoints: [number, number, number][] = [];
      const rArc = 0.65;
      for (let i = 0; i <= 24; i++) {
        const t = i / 24;
        const p = new THREE.Vector3().lerpVectors(vA, vB, t).normalize().multiplyScalar(rArc);
        arcPoints.push([p.x, centerY + p.y, p.z]);
      }

      return {
        atoms,
        bonds,
        arcPoints,
        angleLabel: "109,5°",
        anglePos: [0.72, -0.32, 0.38] as [number, number, number],
        centerLabel: "C (sp³)",
        centerPos: [-0.45, 0.36, 0.15] as [number, number, number],
        outerLabel: "4 H (tứ diện)",
        outerPos: [0, centerY + bondLen + 0.24, 0] as [number, number, number],
      };
    }

    if (molecule === "h2o") {
      const bondLen = 1.38;
      const halfRad = ((104.5 / 2) * Math.PI) / 180;
      const d1 = new THREE.Vector3(Math.sin(halfRad), -Math.cos(halfRad), 0);
      const d2 = new THREE.Vector3(-Math.sin(halfRad), -Math.cos(halfRad), 0);
      const oPos: [number, number, number] = [0, centerY + 0.25, 0];

      const atoms: AtomSpec[] = [
        {
          id: "O",
          element: "O",
          pos: oPos,
          radius: 0.38,
          color: "#C96442",
          edgeColor: "#9A4326",
        },
        {
          id: "H1",
          element: "H",
          pos: [d1.x * bondLen, oPos[1] + d1.y * bondLen, 0],
          radius: 0.22,
          color: "#FAF9F5",
          edgeColor: "#78716C",
        },
        {
          id: "H2",
          element: "H",
          pos: [d2.x * bondLen, oPos[1] + d2.y * bondLen, 0],
          radius: 0.22,
          color: "#FAF9F5",
          edgeColor: "#78716C",
        },
      ];
      const bonds: BondSpec[] = [
        { from: oPos, to: atoms[1].pos, order: 1 },
        { from: oPos, to: atoms[2].pos, order: 1 },
      ];

      const arcPoints: [number, number, number][] = [];
      const rArc = 0.65;
      for (let i = 0; i <= 24; i++) {
        const t = i / 24;
        const p = new THREE.Vector3().lerpVectors(d1, d2, t).normalize().multiplyScalar(rArc);
        arcPoints.push([p.x, oPos[1] + p.y, p.z]);
      }

      return {
        atoms,
        bonds,
        arcPoints,
        angleLabel: "104,5°",
        anglePos: [0, oPos[1] - 0.88, 0] as [number, number, number],
        centerLabel: "O (2 cặp e tự do)",
        centerPos: [0, oPos[1] + 0.56, 0] as [number, number, number],
        outerLabel: "H",
        outerPos: [atoms[1].pos[0] + 0.28, atoms[1].pos[1] - 0.22, 0] as [number, number, number],
      };
    }

    // CO2: linear 180 deg with double bonds
    const cPos: [number, number, number] = [0, centerY, 0];
    const oLeft: [number, number, number] = [-1.45, centerY, 0];
    const oRight: [number, number, number] = [1.45, centerY, 0];
    const atoms: AtomSpec[] = [
      {
        id: "C",
        element: "C",
        pos: cPos,
        radius: 0.34,
        color: "#141413",
        edgeColor: "#292524",
      },
      {
        id: "O1",
        element: "O",
        pos: oLeft,
        radius: 0.32,
        color: "#C96442",
        edgeColor: "#9A4326",
      },
      {
        id: "O2",
        element: "O",
        pos: oRight,
        radius: 0.32,
        color: "#C96442",
        edgeColor: "#9A4326",
      },
    ];
    const bonds: BondSpec[] = [
      { from: cPos, to: oLeft, order: 2 },
      { from: cPos, to: oRight, order: 2 },
    ];
    const arcPoints: [number, number, number][] = [];
    const rArc = 0.68;
    for (let i = 0; i <= 28; i++) {
      const theta = (i / 28) * Math.PI;
      arcPoints.push([Math.cos(theta) * rArc, centerY + Math.sin(theta) * rArc, 0]);
    }

    return {
      atoms,
      bonds,
      arcPoints,
      angleLabel: "180°",
      anglePos: [0, centerY + 0.88, 0] as [number, number, number],
      centerLabel: "C (sp)",
      centerPos: [0, centerY - 0.52, 0] as [number, number, number],
      outerLabel: "O (= nối đôi)",
      outerPos: [1.45, centerY - 0.52, 0] as [number, number, number],
    };
  }, [molecule]);

  return (
    <group>
      {/* Bonds */}
      {data.bonds.map((b, i) =>
        b.order === 2 ? (
          <React.Fragment key={`bond-${i}`}>
            <BondCylinder from={b.from} to={b.to} offset={[0, 0.08, 0.05]} />
            <BondCylinder from={b.from} to={b.to} offset={[0, -0.08, -0.05]} />
          </React.Fragment>
        ) : (
          <BondCylinder key={`bond-${i}`} from={b.from} to={b.to} />
        )
      )}

      {/* Atoms */}
      {data.atoms.map((atom) => (
        <mesh key={atom.id} position={atom.pos} castShadow>
          <sphereGeometry args={[atom.radius, 28, 28]} />
          <meshStandardMaterial
            color={atom.color}
            roughness={atom.element === "H" ? 0.35 : 0.42}
            metalness={atom.element === "C" ? 0.12 : 0.05}
          />
        </mesh>
      ))}

      {/* Lone pair visual hint for H2O */}
      {molecule === "h2o" && (
        <>
          <mesh position={[0, 0.72, 0.32]} scale={[0.75, 1.1, 0.75]}>
            <sphereGeometry args={[0.16, 16, 16]} />
            <meshStandardMaterial color="#D6D3D1" transparent opacity={0.55} roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.72, -0.32]} scale={[0.75, 1.1, 0.75]}>
            <sphereGeometry args={[0.16, 16, 16]} />
            <meshStandardMaterial color="#D6D3D1" transparent opacity={0.55} roughness={0.5} />
          </mesh>
        </>
      )}

      {/* Bond Angle Arc */}
      <Line points={data.arcPoints} color="#047857" lineWidth={2.2} />

      <MathHtmlLabel position={data.anglePos}>
        <span className="font-semibold text-[#047857]">{data.angleLabel}</span>
      </MathHtmlLabel>
      <MathHtmlLabel position={data.centerPos}>
        <span>{data.centerLabel}</span>
      </MathHtmlLabel>
      <MathHtmlLabel position={data.outerPos}>
        <span>{data.outerLabel}</span>
      </MathHtmlLabel>
    </group>
  );
}

/* ============================================================================
 * 3. SINH HOC (sinh): 3D DNA Double Helix & Chargaff Base-Pair Highlight
 * ========================================================================== */
const DNA_SEQUENCE: readonly BasePairKey[] = [
  "AT",
  "GC",
  "AT",
  "GC",
  "GC",
  "AT",
  "GC",
  "AT",
  "GC",
  "AT",
];

function BiologyDnaHelix({
  selectedBasePair,
  onSelectBasePair,
  reducedMotion,
}: {
  selectedBasePair: BasePairKey;
  onSelectBasePair?: (pair: BasePairKey) => void;
  reducedMotion: boolean;
}) {
  const helixRef = useRef<THREE.Group>(null);

  const { strand1Geom, strand2Geom, rungs } = useMemo(() => {
    const radius = 0.88;
    const heightSpan = 2.85;
    const yStart = -heightSpan / 2;
    const totalTwist = Math.PI * 2; // 1 full pitch over 10 bp
    const samples = 64;

    const pts1: THREE.Vector3[] = [];
    const pts2: THREE.Vector3[] = [];
    for (let i = 0; i <= samples; i++) {
      const t = i / samples;
      const angle = t * totalTwist;
      const y = yStart + t * heightSpan;
      pts1.push(new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius));
      pts2.push(
        new THREE.Vector3(
          Math.cos(angle + Math.PI) * radius,
          y,
          Math.sin(angle + Math.PI) * radius
        )
      );
    }

    const s1Geom = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts1), 64, 0.062, 10, false);
    const s2Geom = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts2), 64, 0.062, 10, false);

    const rungList = DNA_SEQUENCE.map((type, idx) => {
      const t = (idx + 0.5) / DNA_SEQUENCE.length;
      const angle = t * totalTwist;
      const y = yStart + t * heightSpan;
      const dir = new THREE.Vector3(Math.cos(angle), 0, Math.sin(angle));
      const p1 = dir.clone().multiplyScalar(radius);
      const p2 = dir.clone().multiplyScalar(-radius);
      const quat = new THREE.Quaternion().setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        dir.clone().normalize()
      );
      return {
        index: idx,
        type,
        y,
        angle,
        p1,
        p2,
        dir,
        quat,
      };
    });

    return { strand1Geom: s1Geom, strand2Geom: s2Geom, rungs: rungList };
  }, []);

  useEffect(() => {
    return () => {
      strand1Geom.dispose();
      strand2Geom.dispose();
    };
  }, [strand1Geom, strand2Geom]);

  useFrame((_, delta) => {
    if (reducedMotion || !helixRef.current) return;
    const dt = Math.min(delta, 0.05);
    helixRef.current.rotation.y += dt * 0.28;
  });

  // Find a representative rung near the upper middle for the active pair label
  const labelRung = useMemo(() => {
    return (
      rungs.find((r) => r.type === selectedBasePair && r.index >= 6) ??
      rungs.find((r) => r.type === selectedBasePair) ??
      rungs[0]
    );
  }, [rungs, selectedBasePair]);

  return (
    <group ref={helixRef}>
      {/* Two Sugar-Phosphate Backbones */}
      <mesh geometry={strand1Geom} castShadow>
        <meshStandardMaterial color="#141413" roughness={0.42} metalness={0.14} />
      </mesh>
      <mesh geometry={strand2Geom} castShadow>
        <meshStandardMaterial color="#57534E" roughness={0.42} metalness={0.14} />
      </mesh>

      {/* 10 Base-Pair Rungs */}
      {rungs.map((r) => {
        const isAT = r.type === "AT";
        const isHighlighted = r.type === selectedBasePair;
        const baseColor = isAT
          ? isHighlighted
            ? "#047857"
            : "#A7D7C5"
          : isHighlighted
          ? "#C96442"
          : "#E5C1B3";
        const hBondColor = isAT ? "#059669" : "#9A4326";
        const halfOffset = 0.52;
        const halfLen = 0.62;
        const hBondOffsets = isAT ? [-0.07, 0.07] : [-0.1, 0, 0.1];

        return (
          <group
            key={r.index}
            onClick={(e) => {
              e.stopPropagation();
              onSelectBasePair?.(r.type);
            }}
          >
            {/* Left Base Segment */}
            <mesh
              position={[r.dir.x * halfOffset, r.y, r.dir.z * halfOffset]}
              quaternion={r.quat}
            >
              <cylinderGeometry args={[0.055, 0.055, halfLen, 12]} />
              <meshStandardMaterial
                color={baseColor}
                roughness={isHighlighted ? 0.32 : 0.62}
                transparent={!isHighlighted}
                opacity={isHighlighted ? 1 : 0.68}
              />
            </mesh>

            {/* Right Base Segment */}
            <mesh
              position={[-r.dir.x * halfOffset, r.y, -r.dir.z * halfOffset]}
              quaternion={r.quat}
            >
              <cylinderGeometry args={[0.055, 0.055, halfLen, 12]} />
              <meshStandardMaterial
                color={baseColor}
                roughness={isHighlighted ? 0.32 : 0.62}
                transparent={!isHighlighted}
                opacity={isHighlighted ? 1 : 0.68}
              />
            </mesh>

            {/* Hydrogen Bonds (2 for A-T, 3 for G-C) */}
            {hBondOffsets.map((dy, bIdx) => (
              <mesh
                key={bIdx}
                position={[0, r.y + dy, 0]}
                quaternion={r.quat}
              >
                <cylinderGeometry args={[0.018, 0.018, 0.28, 8]} />
                <meshStandardMaterial
                  color={hBondColor}
                  roughness={0.35}
                  transparent={!isHighlighted}
                  opacity={isHighlighted ? 1 : 0.45}
                />
              </mesh>
            ))}

            {/* Backbone Nucleotide Anchor Beads */}
            <mesh position={r.p1}>
              <sphereGeometry args={[0.09, 14, 14]} />
              <meshStandardMaterial color={baseColor} roughness={0.4} />
            </mesh>
            <mesh position={r.p2}>
              <sphereGeometry args={[0.09, 14, 14]} />
              <meshStandardMaterial color={baseColor} roughness={0.4} />
            </mesh>
          </group>
        );
      })}

      {/* Key Landmark Labels */}
      <MathHtmlLabel position={[0, labelRung.y + 0.22, 0]}>
        <span
          className={
            selectedBasePair === "AT"
              ? "font-semibold text-[#047857]"
              : "font-semibold text-[#9A4326]"
          }
        >
          {selectedBasePair === "AT" ? "A–T (2 lk H)" : "G–C (3 lk H)"}
        </span>
      </MathHtmlLabel>
      <MathHtmlLabel position={[0.98, 1.48, 0]}>
        <span>Mạch 3&apos;→5&apos;</span>
      </MathHtmlLabel>
      <MathHtmlLabel position={[-0.98, -1.48, 0]}>
        <span>Mạch 5&apos;→3&apos;</span>
      </MathHtmlLabel>
    </group>
  );
}

/* ============================================================================
 * ROOT 3D SCENE EXPORT
 * ========================================================================== */
export function ScienceLab3DScene({
  activeLab,
  velocity,
  molecule,
  selectedBasePair,
  onSelectBasePair,
  isVisible,
  reducedMotion,
  cameraPreset,
  resetNonce,
}: ScienceLab3DSceneProps) {
  const poseMap = CAMERA_POSES[activeLab];
  const cameraPose = poseMap[cameraPreset] ?? poseMap.iso;
  const shouldAnimate = activeLab === "li" || activeLab === "sinh";

  return (
    <StudioCanvasShell
      isVisible={isVisible}
      reducedMotion={reducedMotion}
      animate={shouldAnimate}
      cameraPose={cameraPose}
      fov={36}
      minDistance={3.0}
      maxDistance={11.5}
      maxPolarAngle={Math.PI * 0.62}
      resetNonce={resetNonce}
      shadowY={activeLab === "li" ? -1.55 : -1.72}
      showContactShadow
    >
      <DemandInvalidator
        depsKey={`${activeLab}-${velocity}-${molecule}-${selectedBasePair}-${reducedMotion}-${cameraPreset}`}
      />

      {activeLab === "li" && (
        <PhysicsSpringOscillator
          velocity={velocity}
          reducedMotion={reducedMotion}
        />
      )}

      {activeLab === "hoa" && <ChemistryMolecule molecule={molecule} />}

      {activeLab === "sinh" && (
        <BiologyDnaHelix
          selectedBasePair={selectedBasePair}
          onSelectBasePair={onSelectBasePair}
          reducedMotion={reducedMotion}
        />
      )}
    </StudioCanvasShell>
  );
}
