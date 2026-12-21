"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Float, MeshTransmissionMaterial } from "@react-three/drei";
import { Suspense, useEffect, useRef, useState } from "react";
import type { Group } from "three";
import { palette } from "@/lib/tokens";

function Cluster() {
  const group = useRef<Group>(null);
  const pointer = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth - 0.5) * 0.6;
      pointer.current.y = (e.clientY / window.innerHeight - 0.5) * 0.4;
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useFrame((state, delta) => {
    if (!group.current) return;
    group.current.rotation.y += delta * 0.08;
    group.current.rotation.x += (pointer.current.y * 0.25 - group.current.rotation.x) * 0.03;
    group.current.position.x += (pointer.current.x * 0.5 - group.current.position.x) * 0.03;
    group.current.position.y = Math.sin(state.clock.elapsedTime * 0.35) * 0.08;
  });

  return (
    <group ref={group}>
      <Float speed={1.2} rotationIntensity={0.25} floatIntensity={0.5}>
        <mesh position={[-1.15, 0.2, 0]} castShadow>
          <icosahedronGeometry args={[0.95, 0]} />
          <MeshTransmissionMaterial
            color={palette.sage}
            roughness={0.18}
            thickness={0.7}
            transmission={0.96}
            ior={1.2}
            chromaticAberration={0.02}
            anisotropy={0.15}
            distortion={0.08}
            distortionScale={0.2}
            temporalDistortion={0.05}
            clearcoat={1}
            clearcoatRoughness={0.12}
          />
        </mesh>
      </Float>

      <Float speed={1.6} rotationIntensity={0.35} floatIntensity={0.6}>
        <mesh position={[1.1, -0.15, -0.3]} rotation={[0.5, 0.4, 0.2]} castShadow>
          <torusGeometry args={[0.72, 0.28, 64, 100]} />
          <meshPhysicalMaterial color={palette.overlay} metalness={0.15} roughness={0.28} clearcoat={0.8} />
        </mesh>
      </Float>

      <Float speed={1} rotationIntensity={0.2} floatIntensity={0.45}>
        <mesh position={[0.1, 0.95, -0.8]} rotation={[0.35, 0.35, 0]} castShadow>
          <boxGeometry args={[0.85, 0.85, 0.85]} />
          <meshPhysicalMaterial color={palette.linen} metalness={0.05} roughness={0.35} clearcoat={0.4} />
        </mesh>
      </Float>

      <Float speed={1.8} rotationIntensity={0.3} floatIntensity={0.5}>
        <mesh position={[0.2, -1.0, 0.1]} castShadow>
          <sphereGeometry args={[0.48, 64, 64]} />
          <meshPhysicalMaterial color={palette.ghost} metalness={0.05} roughness={0.15} clearcoat={1} />
        </mesh>
      </Float>
    </group>
  );
}

function Scene() {
  return (
    <>
      <color attach="background" args={[palette.charcoal]} />
      <ambientLight intensity={0.45} />
      <directionalLight position={[4, 5, 3]} intensity={1.2} color={palette.ghost} />
      <directionalLight position={[-4, -2, -2]} intensity={0.35} color={palette.sage} />
      <Cluster />
      <ContactShadows position={[0, -1.8, 0]} opacity={0.35} scale={10} blur={2.4} far={3} color={palette.charcoal} />
      <Environment preset="city" />
    </>
  );
}

export default function HeroScene() {
  const [active, setActive] = useState(true);
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = container.current;
    if (!node) return;
    const io = new IntersectionObserver(([entry]) => setActive(entry.isIntersecting), { threshold: 0.1 });
    io.observe(node);
    const onVis = () => setActive((v) => (document.hidden ? false : v));
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return (
    <div ref={container} className="absolute inset-0" aria-hidden="true">
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 5.2], fov: 42 }}
        gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
        frameloop={active ? "always" : "never"}
      >
        <Suspense fallback={null}>
          <Scene />
        </Suspense>
      </Canvas>
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,color-mix(in_srgb,var(--charcoal)_35%,transparent)_100%)]" />
    </div>
  );
}
