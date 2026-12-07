"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Html } from "@react-three/drei";
import { ProductItem } from "@/content/site";
import { GlbSlot } from "./GlbSlot";
import { StudioEnvironment } from "./StudioEnvironment";
import { ProductPlaceholderMesh } from "./ProceduralModels";
import { createStoneTexturePair } from "./textures";

interface ShelfItemMeshProps {
  product: ProductItem;
  index: number;
  isActive: boolean;
  isHovered: boolean;
  dragDeltaY: number;
  reducedMotion: boolean;
  onHover: (idx: number | null) => void;
  onSelect: (idx: number) => void;
}

function ShelfItemMesh({
  product,
  index,
  isActive,
  isHovered,
  dragDeltaY,
  reducedMotion,
  onHover,
  onSelect,
}: ShelfItemMeshProps) {
  const itemRef = useRef<THREE.Group>(null);
  const xPos = index * 2.6;

  useFrame((_, delta) => {
    if (!itemRef.current) return;
    if (isHovered || isActive) {
      itemRef.current.rotation.y += (reducedMotion ? 0 : delta * 0.85) + dragDeltaY * 0.05;
    } else if (!reducedMotion) {
      itemRef.current.rotation.y += delta * 0.12;
    }
    const targetScale = isHovered ? 1.14 : isActive ? 1.07 : 0.94;
    itemRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.12);
  });

  return (
    <group position={[xPos, 0.15, 0]}>
      <group
        ref={itemRef}
        onPointerOver={(e) => {
          e.stopPropagation();
          onHover(index);
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          onHover(null);
        }}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(index);
        }}
      >
        <GlbSlot
          slot={product.glbSlot}
          modelUrl={product.modelUrl}
          fallback={<ProductPlaceholderMesh glbSlot={product.glbSlot} scale={0.96} />}
        />
      </group>

      {/* Individual pedestal disc with gold bevel on the shelf */}
      <mesh position={[0, -0.78, 0]} receiveShadow>
        <cylinderGeometry args={[0.74, 0.78, 0.08, 36]} />
        <meshStandardMaterial
          color={isActive ? "#D9E5D1" : "#E8E2D4"}
          roughness={0.84}
        />
      </mesh>
      <mesh position={[0, -0.74, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.74, 0.008, 10, 48]} />
        <meshStandardMaterial
          color={isActive ? "#C5A55A" : "#D5C8A3"}
          metalness={0.7}
          roughness={0.3}
        />
      </mesh>

      <Html position={[0, -0.98, 0]} center>
        <button
          type="button"
          onClick={() => onSelect(index)}
          className={`whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[9.5px] font-semibold tracking-[0.14em] uppercase backdrop-blur-sm transition ${
            isActive
              ? "border-[#132a1e] bg-[#132a1e]/95 text-[#faf8f2] shadow-xs"
              : "border-[#c5a55a]/50 bg-[#faf8f2]/88 text-[#3b5044] hover:border-[#2d6a4f] hover:text-[#132a1e]"
          }`}
        >
          {String(index + 1).padStart(2, "0")} · {product.name}
        </button>
      </Html>
    </group>
  );
}

function ShelfCameraRig({
  activeIndex,
  shelfCount,
}: {
  activeIndex: number;
  shelfCount: number;
}) {
  useFrame((state) => {
    const isCompact = state.size.width < 768;
    const clampedIndex = Math.max(0, Math.min(shelfCount - 1, activeIndex));
    const targetX = clampedIndex * 2.6;
    const targetZ = isCompact ? 3.25 : 3.95;
    state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, targetX, 0.12);
    state.camera.position.z = THREE.MathUtils.lerp(state.camera.position.z, targetZ, 0.12);
    state.camera.position.y = isCompact ? 0.42 : 0.48;
    state.camera.lookAt(state.camera.position.x, -0.06, 0);
  });

  return null;
}

interface ProductShelf3DProps {
  products: readonly ProductItem[];
  activeIndex: number;
  onSelectIndex: (idx: number) => void;
  inView: boolean;
  reducedMotion: boolean;
}

export function ProductShelf3D({
  products,
  activeIndex,
  onSelectIndex,
  inView,
  reducedMotion,
}: ProductShelf3DProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [dragDeltaY, setDragDeltaY] = useState(0);
  const draggingRef = useRef(false);
  const lastXRef = useRef(0);
  const stoneTex = useMemo(() => createStoneTexturePair(), []);

  useEffect(() => {
    return () => stoneTex.dispose();
  }, [stoneTex]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    lastXRef.current = e.clientX;
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const dx = e.clientX - lastXRef.current;
    lastXRef.current = e.clientX;
    setDragDeltaY(dx * 0.22);
  };

  const onPointerUp = () => {
    draggingRef.current = false;
    setDragDeltaY(0);
  };

  return (
    <div
      className="relative h-[300px] w-full cursor-grab overflow-hidden rounded-3xl border border-[#c5a55a]/45 bg-gradient-to-b from-[#faf8f2] via-[#f2ede0] to-[#e7e1d1] shadow-xs active:cursor-grabbing sm:h-[360px] lg:h-[490px]"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerLeave={onPointerUp}
      aria-label="Interactive horizontal 3D shelf of 12 Green Minds India products"
    >
      <Canvas
        shadows
        dpr={[1, 2]}
        frameloop={inView ? "always" : "never"}
        camera={{ position: [0, 0.48, 3.95], fov: 36 }}
        gl={{
          antialias: true,
          alpha: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.06,
        }}
      >
        <StudioEnvironment intensity={0.82} />
        <ambientLight intensity={0.58} color="#fffcf4" />
        <hemisphereLight args={["#fffdf7", "#dce5d5", 0.7]} />
        <directionalLight position={[4, 6, 4]} intensity={1.55} color="#fff8e8" castShadow />
        <directionalLight position={[-3.2, 4.4, -4]} intensity={1.1} color="#fff1cc" />
        <directionalLight position={[-4, 2, 2]} intensity={0.48} color="#b7d69c" />

        <ShelfCameraRig activeIndex={activeIndex} shelfCount={products.length} />

        {/* Continuous limestone shelf beam */}
        <mesh position={[(products.length - 1) * 1.3, -0.88, 0]} receiveShadow>
          <boxGeometry args={[products.length * 2.7 + 4, 0.14, 1.85]} />
          <meshStandardMaterial
            map={stoneTex.map}
            bumpMap={stoneTex.bumpMap}
            bumpScale={0.015}
            roughness={0.88}
          />
        </mesh>

        {products.map((product, index) => (
          <ShelfItemMesh
            key={product.id}
            product={product}
            index={index}
            isActive={index === activeIndex}
            isHovered={index === hoveredIdx}
            dragDeltaY={index === hoveredIdx || index === activeIndex ? dragDeltaY : 0}
            reducedMotion={reducedMotion}
            onHover={setHoveredIdx}
            onSelect={onSelectIndex}
          />
        ))}

        <ContactShadows
          position={[(products.length - 1) * 1.3, -0.805, 0]}
          opacity={0.26}
          scale={products.length * 2.7}
          blur={2.2}
          far={2}
          color="#132a1e"
        />
      </Canvas>
      <div className="pointer-events-none absolute right-3 top-3 rounded-full border border-[#c5a55a]/55 bg-[#faf8f2]/92 px-3 py-1 text-[10px] font-medium tracking-wider text-[#132a1e] uppercase backdrop-blur-sm sm:right-4 sm:top-4 sm:text-[11px]">
        Hover or drag item to rotate
      </div>
    </div>
  );
}
