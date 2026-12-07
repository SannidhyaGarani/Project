"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows } from "@react-three/drei";
import { siteContent } from "@/content/site";
import { GlbSlot } from "./GlbSlot";
import { StudioEnvironment } from "./StudioEnvironment";
import { PremiumBottle1L } from "./ProceduralModels";
import { createStoneTexturePair } from "./textures";

interface PlinthCoreProps {
  edition: "warli" | "geometric";
  dragRotationY: number;
  reducedMotion: boolean;
}

function PlinthCore({ edition, dragRotationY, reducedMotion }: PlinthCoreProps) {
  const bottleRef = useRef<THREE.Group>(null);
  const stoneTex = useMemo(() => createStoneTexturePair(), []);

  useEffect(() => {
    return () => stoneTex.dispose();
  }, [stoneTex]);

  useFrame((_, delta) => {
    if (!bottleRef.current) return;
    const idleSpin = reducedMotion ? 0 : delta * 0.12;
    bottleRef.current.rotation.y =
      THREE.MathUtils.lerp(bottleRef.current.rotation.y, dragRotationY, 0.12) + idleSpin;
  });

  const activeSlot =
    edition === "warli"
      ? siteContent.glbSlots.bottleWarli
      : siteContent.glbSlots.bottleGeometric;

  return (
    <>
      <StudioEnvironment intensity={0.82} />
      <ambientLight intensity={0.58} color="#fffcf4" />
      <hemisphereLight args={["#fffdf7", "#dce5d5", 0.7]} />
      <directionalLight position={[4, 6, 4.2]} intensity={1.6} color="#fff7e5" castShadow />
      <directionalLight position={[-3.2, 4.5, -4]} intensity={1.15} color="#fff1cc" />
      <directionalLight position={[-3, 2, 2]} intensity={0.5} color="#b7d69c" />

      <group position={[0, -0.14, 0]}>
        {/* 1 Litre Bottle */}
        <group ref={bottleRef} position={[0, 0.45, 0]}>
          <GlbSlot
            slot={activeSlot.slot}
            modelUrl={activeSlot.modelUrl}
            fallback={<PremiumBottle1L edition={edition} scale={1.12} />}
          />
        </group>

        {/* Sculpted Travertine Stone Plinth */}
        <mesh position={[0, -0.58, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[0.92, 0.96, 0.48, 56]} />
          <meshStandardMaterial
            map={stoneTex.map}
            bumpMap={stoneTex.bumpMap}
            bumpScale={0.018}
            roughness={0.86}
            metalness={0.02}
          />
        </mesh>
        <mesh position={[0, -0.84, 0]} receiveShadow>
          <cylinderGeometry args={[1.05, 1.08, 0.08, 56]} />
          <meshStandardMaterial
            map={stoneTex.map}
            bumpMap={stoneTex.bumpMap}
            bumpScale={0.015}
            roughness={0.9}
          />
        </mesh>
        <mesh position={[0, -0.34, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.92, 0.01, 12, 72]} />
          <meshStandardMaterial color="#C5A55A" metalness={0.82} roughness={0.24} />
        </mesh>
      </group>

      <ContactShadows
        position={[0, -1.03, 0]}
        opacity={0.34}
        scale={4.5}
        blur={2.2}
        far={2}
        color="#132a1e"
      />
    </>
  );
}

interface BottlePlinthSceneProps {
  edition: "warli" | "geometric";
  onEditionChange: (edition: "warli" | "geometric") => void;
  inView: boolean;
  reducedMotion: boolean;
}

export function BottlePlinthScene({
  edition,
  onEditionChange,
  inView,
  reducedMotion,
}: BottlePlinthSceneProps) {
  const [dragRotationY, setDragRotationY] = useState(0);
  const draggingRef = useRef(false);
  const startXRef = useRef(0);
  const startRotRef = useRef(0);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    startXRef.current = e.clientX;
    startRotRef.current = dragRotationY;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const dx = e.clientX - startXRef.current;
    const nextRot = startRotRef.current + dx * 0.012;
    setDragRotationY(nextRot);
    const normalized = Math.abs(Math.sin(nextRot * 0.5));
    if (normalized > 0.72 && edition === "warli") {
      onEditionChange("geometric");
    } else if (normalized < 0.35 && edition === "geometric") {
      onEditionChange("warli");
    }
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  return (
    <div
      className="relative h-[380px] w-full cursor-grab select-none active:cursor-grabbing sm:h-[460px] lg:h-[500px]"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      role="region"
      aria-label="Interactive 1 litre bottle on stone plinth. Drag horizontally to rotate between Warli and geometric editions."
    >
      <Canvas
        shadows
        dpr={[1, 2]}
        frameloop={inView ? "always" : "never"}
        camera={{ position: [0, 0.62, 3.95], fov: 36 }}
        gl={{
          antialias: true,
          alpha: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.06,
        }}
      >
        <PlinthCore
          edition={edition}
          dragRotationY={dragRotationY}
          reducedMotion={reducedMotion}
        />
      </Canvas>
      <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-[#c5a55a]/55 bg-[#faf8f2]/92 px-3.5 py-1 text-[11px] font-medium tracking-wider text-[#132a1e] uppercase shadow-sm backdrop-blur-sm">
        Drag horizontally to rotate &amp; switch artwork
      </div>
    </div>
  );
}
