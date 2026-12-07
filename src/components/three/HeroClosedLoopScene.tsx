"use client";

import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Html } from "@react-three/drei";
import { siteContent } from "@/content/site";
import { GlbSlot } from "./GlbSlot";
import { StudioEnvironment } from "./StudioEnvironment";
import {
  LeafGlobe,
  LeafWithDew,
  PremiumBottle1L,
  ProductPlaceholderMesh,
  SoilAndSprout,
} from "./ProceduralModels";
import {
  createDissolveMaterial,
  createFibreMaterial,
  createFoldMaterial,
} from "./shaders";

function smoothStepRange(val: number, min: number, max: number): number {
  const t = Math.max(0, Math.min(1, (val - min) / (max - min)));
  return t * t * (3 - 2 * t);
}

function bandWeight(
  progress: number,
  start: number,
  peakStart: number,
  peakEnd: number,
  end: number
): number {
  if (progress <= start || progress >= end) return 0;
  if (progress >= peakStart && progress <= peakEnd) return 1;
  if (progress < peakStart) return smoothStepRange(progress, start, peakStart);
  return 1 - smoothStepRange(progress, peakEnd, end);
}

function PollenParticles({
  count = 110,
  reducedMotion,
}: {
  count?: number;
  reducedMotion: boolean;
}) {
  const pointsRef = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = Math.sin(i * 12.9898) * 4.8;
      arr[i * 3 + 1] = Math.cos(i * 78.233) * 2.8;
      arr[i * 3 + 2] = Math.sin(i * 39.425) * 2.4 - 0.5;
    }
    return arr;
  }, [count]);

  useFrame((state) => {
    if (reducedMotion || !pointsRef.current) return;
    pointsRef.current.rotation.y = state.clock.elapsedTime * 0.02;
    pointsRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.3) * 0.1;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.028}
        color="#C5A55A"
        transparent
        opacity={0.45}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}

interface InnerSceneProps {
  progressRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
  onSelectOrbitProduct?: (id: string) => void;
}

function ClosedLoopCore({
  progressRef,
  reducedMotion,
  onSelectOrbitProduct,
}: InnerSceneProps) {
  const leafGroupRef = useRef<THREE.Group>(null);
  const globeGroupRef = useRef<THREE.Group>(null);
  const fibreMeshRef = useRef<THREE.Mesh>(null);
  const foldMeshRef = useRef<THREE.Mesh>(null);
  const bottleGroupRef = useRef<THREE.Group>(null);
  const familyGroupRef = useRef<THREE.Group>(null);
  const dissolveGroupRef = useRef<THREE.Group>(null);
  const sproutGroupRef = useRef<THREE.Group>(null);

  const fibreMat = useMemo(() => createFibreMaterial(), []);
  const foldMat = useMemo(() => createFoldMaterial(), []);
  const dissolveMat = useMemo(() => createDissolveMaterial("#2D6A4F", "#C5A55A"), []);
  const matsRef = useRef({ fibreMat, foldMat, dissolveMat });

  useEffect(() => {
    const mats = matsRef.current;
    return () => {
      mats.fibreMat.dispose();
      mats.foldMat.dispose();
      mats.dissolveMat.dispose();
    };
  }, []);

  const orbitSlots = useMemo(
    () => [
      { id: "caps-and-preforms", slot: "caps-and-preforms", label: "Caps & Preforms" },
      { id: "compostable-stretch-film", slot: "compostable-stretch-film", label: "Stretch Film" },
      { id: "shopping-bags", slot: "shopping-bags", label: "Shopping Bags" },
      { id: "compostable-food-packaging", slot: "compostable-food-packaging", label: "Food Packaging" },
      { id: "courier-bags", slot: "courier-bags", label: "Courier Bags" },
      { id: "plant-grow-bags", slot: "plant-grow-bags", label: "Plant Grow Bags" },
    ],
    []
  );

  useFrame((state) => {
    const isMobile = state.size.width < 768;
    const p = progressRef.current;
    const t = state.clock.elapsedTime;

    // Desktop centers 3D focal point in the open clearing between left copy and slim right rail
    const baseZ = isMobile ? 3.65 : 3.9;
    const macroZ = isMobile ? 2.75 : 2.45;
    const pullBack = smoothStepRange(p, 0.06, 0.24);
    const proofZoom = bandWeight(p, 0.68, 0.75, 0.84, 0.90) * 0.42;
    const targetZ = THREE.MathUtils.lerp(macroZ, baseZ, pullBack) - proofZoom;
    const lookX = isMobile ? 0 : -0.34;
    const camX = isMobile ? 0 : THREE.MathUtils.lerp(-0.24, -0.3, pullBack);

    state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, camX, 0.08);
    state.camera.position.z = THREE.MathUtils.lerp(state.camera.position.z, targetZ, 0.08);
    state.camera.position.y = THREE.MathUtils.lerp(
      state.camera.position.y,
      isMobile ? 0.12 : 0.08,
      0.08
    );
    state.camera.lookAt(lookX, 0.04, 0);

    // 1. LEAF (0.00 -> 0.19)
    const leafW = p < 0.14 ? 1 : bandWeight(p, -0.05, 0.0, 0.11, 0.20);
    if (leafGroupRef.current) {
      leafGroupRef.current.visible = leafW > 0.01;
      const s = (isMobile ? 1.06 : 1.24) * (0.45 + 0.55 * leafW);
      leafGroupRef.current.scale.setScalar(s);
      leafGroupRef.current.rotation.y = (1 - leafW) * 1.4;
    }

    // 2. GLOBE (0.12 -> 0.34)
    const globeW = bandWeight(p, 0.11, 0.18, 0.26, 0.34);
    if (globeGroupRef.current) {
      globeGroupRef.current.visible = globeW > 0.01;
      globeGroupRef.current.scale.setScalar((isMobile ? 1.02 : 1.18) * globeW);
    }

    // 3. FIBRE SHEET (0.26 -> 0.47)
    const fibreW = bandWeight(p, 0.25, 0.33, 0.41, 0.48);
    matsRef.current.fibreMat.uniforms.uTime.value = t;
    matsRef.current.fibreMat.uniforms.uCurl.value = 1 - bandWeight(p, 0.28, 0.34, 0.40, 0.46);
    matsRef.current.fibreMat.uniforms.uOpacity.value = fibreW;
    if (fibreMeshRef.current) {
      fibreMeshRef.current.visible = fibreW > 0.01;
      fibreMeshRef.current.rotation.y = Math.sin(t * 0.3) * 0.05;
    }

    // 4. ORIGAMI FOLD + WARLI PRINT (0.40 -> 0.60)
    const foldW = bandWeight(p, 0.39, 0.46, 0.55, 0.62);
    const foldLocal = smoothStepRange(p, 0.42, 0.54);
    matsRef.current.foldMat.uniforms.uFoldProgress.value = foldLocal;
    matsRef.current.foldMat.uniforms.uPrintProgress.value = smoothStepRange(p, 0.46, 0.56);
    matsRef.current.foldMat.uniforms.uOpacity.value = foldW;
    if (foldMeshRef.current) {
      foldMeshRef.current.visible = foldW > 0.01 && p < 0.58;
    }

    // 4b/5/6. 1L BOTTLE (0.54 -> 0.89)
    const bottleW = bandWeight(p, 0.53, 0.58, 0.83, 0.90);
    if (bottleGroupRef.current) {
      bottleGroupRef.current.visible = bottleW > 0.01;
      const bScale = (isMobile ? 0.98 : 1.16) * bottleW;
      bottleGroupRef.current.scale.setScalar(bScale);
      bottleGroupRef.current.rotation.y = (p - 0.55) * 3.8 + (reducedMotion ? 0 : t * 0.14);
    }

    // 5. FAMILY ORBIT (0.55 -> 0.76)
    const familyW = bandWeight(p, 0.54, 0.61, 0.70, 0.77);
    if (familyGroupRef.current) {
      familyGroupRef.current.visible = familyW > 0.02;
      const orbitBase = reducedMotion ? 0 : t * 0.18;
      familyGroupRef.current.children.forEach((child, idx) => {
        const angle = (idx / orbitSlots.length) * Math.PI * 2 + orbitBase + p * 2.2;
        const radius = (isMobile ? 1.32 : 1.82) * familyW;
        child.position.set(
          Math.cos(angle) * radius,
          Math.sin(angle * 2 + idx) * 0.24,
          Math.sin(angle) * radius * 0.62
        );
        child.scale.setScalar((isMobile ? 0.4 : 0.48) * familyW);
        child.rotation.y = -angle;
      });
    }

    // 7. RETURN TO SOIL & SPROUT (0.84 -> 1.00)
    const dissolveT = smoothStepRange(p, 0.84, 0.96);
    const returnW = smoothStepRange(p, 0.83, 0.91);
    matsRef.current.dissolveMat.uniforms.uDissolve.value = dissolveT;
    matsRef.current.dissolveMat.uniforms.uOpacity.value = Math.max(0, (1 - dissolveT) * returnW);
    if (dissolveGroupRef.current) {
      dissolveGroupRef.current.visible = p > 0.83 && dissolveT < 0.97;
    }
    if (sproutGroupRef.current) {
      sproutGroupRef.current.visible = p > 0.85;
      const sproutGrowth = smoothStepRange(p, 0.87, 0.99);
      sproutGroupRef.current.scale.setScalar(
        (isMobile ? 1.08 : 1.24) * Math.max(0.05, sproutGrowth)
      );
    }
  });

  return (
    <>
      <StudioEnvironment intensity={0.8} />
      <ambientLight intensity={0.62} color="#fffcf4" />
      <hemisphereLight args={["#fffdf7", "#d8e4d1", 0.7]} />
      <directionalLight
        position={[3.8, 5.8, 4.5]}
        intensity={1.65}
        color="#fff6e3"
        castShadow
      />
      <directionalLight position={[-3.2, 4.4, -4]} intensity={1.15} color="#fff1cc" />
      <directionalLight position={[-4, 2.5, 2]} intensity={0.55} color="#b7d69c" />

      <PollenParticles reducedMotion={reducedMotion} />

      {/* Stage 1: Leaf + Dew */}
      <group ref={leafGroupRef}>
        <GlbSlot
          slot={siteContent.glbSlots.leaf.slot}
          modelUrl={siteContent.glbSlots.leaf.modelUrl}
          fallback={<LeafWithDew animate={!reducedMotion} />}
        />
      </group>

      {/* Stage 2: Translucent Leaf-Texture Globe */}
      <group ref={globeGroupRef} visible={false}>
        <GlbSlot
          slot={siteContent.glbSlots.globe.slot}
          modelUrl={siteContent.glbSlots.globe.modelUrl}
          fallback={<LeafGlobe animate={!reducedMotion} />}
        />
      </group>

      {/* Stage 3: Plant Fibre & Kraft Sheet */}
      <mesh ref={fibreMeshRef} visible={false} material={fibreMat}>
        <planeGeometry args={[2.5, 1.7, 36, 26]} />
      </mesh>

      {/* Stage 4: Origami Fold + Warli Print Shader */}
      <mesh ref={foldMeshRef} visible={false} material={foldMat}>
        <planeGeometry args={[2.2, 1.65, 40, 30]} />
      </mesh>

      {/* Stages 4b, 5, 6: 1 Litre Warli Bottle */}
      <group ref={bottleGroupRef} visible={false}>
        <GlbSlot
          slot={siteContent.glbSlots.bottleWarli.slot}
          modelUrl={siteContent.glbSlots.bottleWarli.modelUrl}
          fallback={<PremiumBottle1L edition="warli" />}
        />
      </group>

      {/* Stage 5: Product Family Orbit */}
      <group ref={familyGroupRef} visible={false}>
        {orbitSlots.map((item) => (
          <group key={item.id}>
            <ProductPlaceholderMesh glbSlot={item.slot} scale={0.92} />
            <Html
              position={[0, -0.78, 0]}
              center
              style={{ pointerEvents: "auto" }}
            >
              <button
                type="button"
                onClick={() => onSelectOrbitProduct?.(item.id)}
                className="whitespace-nowrap rounded-full border border-[#c5a55a]/65 bg-[#faf8f2]/95 px-2.5 py-0.5 text-[9.5px] font-semibold tracking-[0.14em] text-[#132a1e] uppercase shadow-xs backdrop-blur-sm transition hover:bg-[#132a1e] hover:text-[#faf8f2]"
              >
                {item.label}
              </button>
            </Html>
          </group>
        ))}
      </group>

      {/* Stage 7: Dissolving vessel & Sprout in soil */}
      <mesh ref={dissolveGroupRef} visible={false} material={dissolveMat}>
        <cylinderGeometry args={[0.42, 0.44, 1.4, 32, 14]} />
      </mesh>
      <group ref={sproutGroupRef} visible={false}>
        <SoilAndSprout growth={1} />
      </group>

      <ContactShadows
        position={[0, -1.25, 0]}
        opacity={0.28}
        scale={7}
        blur={2.6}
        far={3}
        color="#132a1e"
      />
    </>
  );
}

interface HeroClosedLoopCanvasProps {
  progressRef: React.MutableRefObject<number>;
  inView: boolean;
  reducedMotion: boolean;
  onSelectOrbitProduct?: (id: string) => void;
}

export function HeroClosedLoopCanvas({
  progressRef,
  inView,
  reducedMotion,
  onSelectOrbitProduct,
}: HeroClosedLoopCanvasProps) {
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      frameloop={inView ? "always" : "never"}
      camera={{ position: [-0.45, 0.1, 2.55], fov: 38, near: 0.1, far: 40 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.06,
      }}
      aria-label="Interactive 3D Closed Loop packaging sequence"
    >
      <ClosedLoopCore
        progressRef={progressRef}
        reducedMotion={reducedMotion}
        onSelectOrbitProduct={onSelectOrbitProduct}
      />
    </Canvas>
  );
}
