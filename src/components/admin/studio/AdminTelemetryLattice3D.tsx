"use client";

import React, { useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, OrbitControls } from "@react-three/drei";

export interface TelemetryNodeDatum {
  key: string;
  label: string;
  value: number;
  color: string;
  description?: string;
}

export interface AdminTelemetryLattice3DProps {
  nodes: TelemetryNodeDatum[];
  activeKey?: string;
  onSelectNode?: (key: string) => void;
  reducedMotion: boolean;
  isVisible: boolean;
}

function LatticeScene({
  nodes,
  activeKey,
  onSelectNode,
  reducedMotion,
  isVisible,
}: AdminTelemetryLattice3DProps) {
  const groupRef = useRef<THREE.Group>(null);
  const draggingRef = useRef(false);

  const maxValue = useMemo(() => {
    const max = Math.max(1, ...nodes.map((n) => Math.max(0, n.value)));
    return max;
  }, [nodes]);

  const placedNodes = useMemo(() => {
    const count = Math.max(1, nodes.length);
    const radius = count <= 4 ? 1.55 : 1.85;
    return nodes.map((node, index) => {
      const angle = (index / count) * Math.PI * 2 - Math.PI / 2;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      const ratio = Math.max(0, node.value) / maxValue;
      const height = 0.35 + ratio * 1.85;
      return {
        ...node,
        x,
        z,
        angle,
        height,
      };
    });
  }, [nodes, maxValue]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    if (!isVisible || reducedMotion || draggingRef.current) return;
    groupRef.current.rotation.y += Math.min(delta, 0.05) * 0.08;
  });

  return (
    <>
      <hemisphereLight args={["#FAF9F5", "#DDD6C7", 1.3]} />
      <directionalLight position={[4.5, 6.2, 4.8]} intensity={1.75} color="#FFF9F0" />
      <directionalLight position={[-4.5, 2.5, -3.5]} intensity={0.7} color="#DFF2EA" />

      <group ref={groupRef} position={[0, -0.55, 0]}>
        {/* Architectural drafting plinth */}
        <mesh position={[0, -0.06, 0]}>
          <cylinderGeometry args={[2.55, 2.65, 0.12, 64]} />
          <meshStandardMaterial color="#F2EFE9" roughness={0.88} metalness={0.04} />
        </mesh>

        {/* Outer ring hairline */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}>
          <ringGeometry args={[2.38, 2.41, 64]} />
          <meshBasicMaterial color="#D6D1C4" side={THREE.DoubleSide} />
        </mesh>

        {/* Inner ring hairline */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}>
          <ringGeometry args={[1.05, 1.075, 48]} />
          <meshBasicMaterial color="#E6E2D8" side={THREE.DoubleSide} />
        </mesh>

        {/* Central HSA Core Pylon */}
        <group position={[0, 0, 0]}>
          <mesh position={[0, 0.52, 0]}>
            <cylinderGeometry args={[0.28, 0.34, 1.04, 6]} />
            <meshStandardMaterial color="#141413" roughness={0.45} metalness={0.2} />
          </mesh>
          <mesh position={[0, 1.06, 0]}>
            <cylinderGeometry args={[0.22, 0.28, 0.06, 6]} />
            <meshStandardMaterial color="#047857" roughness={0.35} metalness={0.15} />
          </mesh>
        </group>

        {/* Data Prisms & Connector Struts */}
        {placedNodes.map((node) => {
          const isActive = activeKey === node.key;
          const strutLength = Math.hypot(node.x, node.z) - 0.34;
          const strutMidX = node.x * 0.5;
          const strutMidZ = node.z * 0.5;

          return (
            <group key={node.key}>
              {/* Hairline radial strut to center pylon */}
              <mesh
                position={[strutMidX, 0.03, strutMidZ]}
                rotation={[0, -node.angle, 0]}
              >
                <boxGeometry args={[strutLength, 0.02, 0.025]} />
                <meshStandardMaterial
                  color={isActive ? "#047857" : "#D6D1C4"}
                  roughness={0.6}
                />
              </mesh>

              {/* Base pad ring when active */}
              {isActive && (
                <mesh rotation={[-Math.PI / 2, 0, 0]} position={[node.x, 0.01, node.z]}>
                  <ringGeometry args={[0.38, 0.44, 32]} />
                  <meshBasicMaterial color="#047857" side={THREE.DoubleSide} />
                </mesh>
              )}

              {/* Architectural data prism */}
              <mesh
                position={[node.x, node.height / 2 + (isActive ? 0.08 : 0), node.z]}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectNode?.(node.key);
                }}
                onPointerOver={(e) => {
                  e.stopPropagation();
                  if (typeof document !== "undefined") {
                    document.body.style.cursor = "pointer";
                  }
                }}
                onPointerOut={() => {
                  if (typeof document !== "undefined") {
                    document.body.style.cursor = "default";
                  }
                }}
              >
                <cylinderGeometry args={[0.28, 0.32, node.height, 8]} />
                <meshStandardMaterial
                  color={node.color}
                  roughness={isActive ? 0.25 : 0.45}
                  metalness={isActive ? 0.18 : 0.08}
                />
              </mesh>

              {/* Cap hairline */}
              <mesh
                position={[node.x, node.height + 0.015 + (isActive ? 0.08 : 0), node.z]}
              >
                <cylinderGeometry args={[0.26, 0.28, 0.03, 8]} />
                <meshStandardMaterial color="#FFFFFF" roughness={0.35} />
              </mesh>
            </group>
          );
        })}
      </group>

      <ContactShadows
        position={[0, -0.62, 0]}
        opacity={0.22}
        scale={7.2}
        blur={2.2}
        far={3.8}
        color="#292524"
        frames={1}
      />

      <OrbitControls
        enablePan={false}
        enableZoom={false}
        enableDamping
        dampingFactor={0.08}
        minPolarAngle={Math.PI * 0.22}
        maxPolarAngle={Math.PI * 0.44}
        onStart={() => {
          draggingRef.current = true;
        }}
        onEnd={() => {
          draggingRef.current = false;
        }}
      />
    </>
  );
}

export default function AdminTelemetryLattice3D(props: AdminTelemetryLattice3DProps) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [4.2, 3.1, 4.6], fov: 35 }}
      frameloop={props.isVisible && !props.reducedMotion ? "always" : "demand"}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      }}
      style={{ width: "100%", height: "100%" }}
    >
      <LatticeScene {...props} />
    </Canvas>
  );
}
