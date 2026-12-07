"use client";

import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { createDewMaterial } from "./shaders";
import {
  createGeometricBottleTexture,
  createGlobeLeafTexturePair,
  createLeafTexturePair,
  createPaperBumpTexture,
  createSoilTexturePair,
  createWarliBottleTexture,
} from "./textures";

/**
 * Builds a rounded-corner beveled ExtrudeGeometry centered at origin so bags,
 * pouches, and moulded food boxes have realistic organic folds instead of hard CG edges.
 */
function buildBeveledRectGeometry(
  width: number,
  height: number,
  depth: number,
  cornerRadius = 0.06,
  bevelSize = 0.025
): THREE.ExtrudeGeometry {
  const r = Math.min(cornerRadius, width * 0.25, height * 0.25);
  const hw = width * 0.5 - bevelSize;
  const hh = height * 0.5 - bevelSize;

  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.02, depth - bevelSize * 2),
    bevelEnabled: true,
    bevelThickness: bevelSize,
    bevelSize,
    bevelSegments: 4,
    curveSegments: 12,
  });
  geo.center();
  return geo;
}

/**
 * Builds a realistic curved botanical leaf blade + petiole by deforming a high-res grid.
 */
function buildSculptedLeafGeometry(): THREE.BufferGeometry {
  const segX = 48;
  const segY = 68;
  const geo = new THREE.PlaneGeometry(1.85, 2.85, segX, segY);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    const ux = pos.getX(i) / (1.85 * 0.5);
    const uy = pos.getY(i) / (2.85 * 0.5);
    const v = (uy + 1) * 0.5;

    let halfWidth = 0;
    if (v < 0.12) {
      halfWidth = 0.036 + (v / 0.12) * 0.038;
    } else {
      const bv = (v - 0.12) / 0.88;
      halfWidth = Math.sin(Math.pow(bv, 0.72) * Math.PI) * 0.92;
      halfWidth *= 1 - 0.14 * Math.pow(bv, 3);
    }

    const x = ux * halfWidth;
    const y = uy * 1.42;

    const midribV = Math.abs(ux) * 0.08 * Math.sin(v * Math.PI);
    const cup = -Math.pow(ux, 2) * 0.065 * Math.sin(v * Math.PI);
    const arch = -0.2 * Math.pow(v - 0.42, 2) + 0.07;
    const tipDrop = -0.16 * Math.pow(Math.max(0, v - 0.72), 2);
    const edgeRipple = Math.sin(v * 18.0) * 0.012 * Math.pow(Math.abs(ux), 1.6);
    const z = arch + tipDrop + midribV + cup + edgeRipple;

    const xShifted = x + Math.sin(v * Math.PI * 1.2) * 0.04;
    pos.setXYZ(i, xShifted, y, z);
  }

  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a realistic sculpted 1L carton-cylinder bottle profile via LatheGeometry.
 */
function buildBottleLatheGeometry(): THREE.LatheGeometry {
  const points: THREE.Vector2[] = [
    new THREE.Vector2(0.0, -0.78),
    new THREE.Vector2(0.36, -0.78),
    new THREE.Vector2(0.415, -0.75),
    new THREE.Vector2(0.435, -0.68),
    new THREE.Vector2(0.435, -0.1),
    new THREE.Vector2(0.425, 0.25),
    new THREE.Vector2(0.42, 0.56),
    new THREE.Vector2(0.39, 0.68),
    new THREE.Vector2(0.28, 0.82),
    new THREE.Vector2(0.165, 0.93),
    new THREE.Vector2(0.155, 1.01),
    new THREE.Vector2(0.168, 1.03),
    new THREE.Vector2(0.152, 1.05),
    new THREE.Vector2(0.152, 1.09),
  ];
  return new THREE.LatheGeometry(points, 48);
}

/**
 * Builds a realistic rounded-bottom preform tube via LatheGeometry.
 */
function buildPreformLatheGeometry(): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [];
  for (let a = 0; a <= 10; a++) {
    const theta = (a / 10) * (Math.PI / 2);
    pts.push(
      new THREE.Vector2(
        Math.sin(theta) * 0.115,
        -0.35 + (1 - Math.cos(theta)) * 0.115
      )
    );
  }
  pts.push(new THREE.Vector2(0.125, 0.36));
  pts.push(new THREE.Vector2(0.165, 0.38));
  pts.push(new THREE.Vector2(0.135, 0.41));
  pts.push(new THREE.Vector2(0.135, 0.48));
  pts.push(new THREE.Vector2(0.152, 0.5));
  pts.push(new THREE.Vector2(0.135, 0.52));
  pts.push(new THREE.Vector2(0.135, 0.56));
  pts.push(new THREE.Vector2(0.105, 0.56));
  return new THREE.LatheGeometry(pts, 36);
}

export function LeafWithDew({
  scale = 1,
  animate = true,
}: {
  scale?: number;
  animate?: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const dewMat = useMemo(() => createDewMaterial(), []);
  const dewMatRef = useRef(dewMat);
  const leafTex = useMemo(() => createLeafTexturePair(), []);
  const leafGeometry = useMemo(() => buildSculptedLeafGeometry(), []);

  useEffect(() => {
    const mat = dewMatRef.current;
    return () => {
      mat.dispose();
      leafTex.dispose();
      leafGeometry.dispose();
    };
  }, [leafTex, leafGeometry]);

  useFrame((state) => {
    dewMatRef.current.uniforms.uTime.value = state.clock.elapsedTime;
    if (animate && groupRef.current) {
      groupRef.current.rotation.z =
        -0.14 + Math.sin(state.clock.elapsedTime * 0.55) * 0.035;
      groupRef.current.rotation.x =
        0.22 + Math.cos(state.clock.elapsedTime * 0.42) * 0.024;
    }
  });

  return (
    <group ref={groupRef} scale={scale} rotation={[0.22, -0.22, -0.14]}>
      <mesh geometry={leafGeometry} castShadow receiveShadow>
        <meshPhysicalMaterial
          map={leafTex.map}
          bumpMap={leafTex.bumpMap}
          bumpScale={0.028}
          emissive="#1a402a"
          emissiveIntensity={0.16}
          roughness={0.38}
          metalness={0.02}
          clearcoat={0.28}
          clearcoatRoughness={0.32}
          sheen={0.45}
          sheenColor="#cfe4b8"
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Crystal-clear Morning Dew Meniscus Droplets */}
      {[
        { pos: [0.19, 0.25, 0.095] as [number, number, number], r: 0.135 },
        { pos: [-0.23, -0.06, 0.072] as [number, number, number], r: 0.092 },
        { pos: [0.1, -0.39, 0.052] as [number, number, number], r: 0.068 },
        { pos: [-0.08, 0.56, 0.065] as [number, number, number], r: 0.055 },
      ].map((drop, i) => (
        <group key={i} position={drop.pos}>
          <mesh scale={[1, 1.12, 0.58]} castShadow>
            <sphereGeometry args={[drop.r, 28, 24]} />
            <meshPhysicalMaterial
              color="#ffffff"
              transmission={0.94}
              ior={1.333}
              thickness={0.55}
              roughness={0.015}
              clearcoat={1}
              envMapIntensity={1.8}
              transparent
            />
          </mesh>
          <mesh scale={[1.03, 1.15, 0.61]} material={dewMat}>
            <sphereGeometry args={[drop.r, 24, 20]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function LeafGlobe({
  scale = 1,
  animate = true,
}: {
  scale?: number;
  animate?: boolean;
}) {
  const globeRef = useRef<THREE.Mesh>(null);
  const orbitOuterRef = useRef<THREE.Mesh>(null);
  const orbitInnerRef = useRef<THREE.Mesh>(null);
  const globeTex = useMemo(() => createGlobeLeafTexturePair(), []);

  useEffect(() => {
    return () => globeTex.dispose();
  }, [globeTex]);

  useFrame((_, delta) => {
    if (!animate) return;
    if (globeRef.current) globeRef.current.rotation.y += delta * 0.16;
    if (orbitOuterRef.current) orbitOuterRef.current.rotation.z += delta * 0.22;
    if (orbitInnerRef.current) orbitInnerRef.current.rotation.z -= delta * 0.15;
  });

  return (
    <group scale={scale}>
      <mesh ref={globeRef} castShadow>
        <sphereGeometry args={[0.96, 56, 56]} />
        <meshPhysicalMaterial
          map={globeTex.map}
          bumpMap={globeTex.bumpMap}
          bumpScale={0.024}
          transparent
          opacity={0.96}
          roughness={0.22}
          transmission={0.28}
          ior={1.42}
          thickness={0.7}
          clearcoat={0.42}
          clearcoatRoughness={0.18}
        />
      </mesh>

      {/* Luminous botanical atmosphere rim */}
      <mesh scale={1.065}>
        <sphereGeometry args={[0.96, 40, 40]} />
        <meshBasicMaterial
          color="#B7D69C"
          transparent
          opacity={0.22}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>

      {/* Dual brushed gold hairline orbits */}
      <mesh ref={orbitOuterRef} rotation={[1.12, 0.28, 0]}>
        <torusGeometry args={[1.32, 0.014, 14, 112]} />
        <meshStandardMaterial
          color="#D1B062"
          emissive="#6d5418"
          emissiveIntensity={0.18}
          metalness={0.86}
          roughness={0.2}
        />
      </mesh>
      <mesh ref={orbitInnerRef} rotation={[0.52, -0.65, 0.3]}>
        <torusGeometry args={[1.18, 0.008, 12, 96]} />
        <meshStandardMaterial
          color="#DEC07A"
          metalness={0.82}
          roughness={0.24}
        />
      </mesh>
    </group>
  );
}

export function PremiumBottle1L({
  edition,
  scale = 1,
}: {
  edition: "warli" | "geometric";
  scale?: number;
}) {
  const warliTex = useMemo(() => createWarliBottleTexture(), []);
  const geoTex = useMemo(() => createGeometricBottleTexture(), []);
  const paperBump = useMemo(() => createPaperBumpTexture(), []);
  const bottleGeo = useMemo(() => buildBottleLatheGeometry(), []);

  useEffect(() => {
    return () => {
      warliTex.dispose();
      geoTex.dispose();
      paperBump.dispose();
      bottleGeo.dispose();
    };
  }, [warliTex, geoTex, paperBump, bottleGeo]);

  const activeTex = edition === "warli" ? warliTex : geoTex;

  return (
    <group scale={scale}>
      <mesh geometry={bottleGeo} castShadow receiveShadow>
        <meshStandardMaterial
          map={activeTex}
          bumpMap={paperBump}
          bumpScale={0.012}
          roughness={0.72}
          metalness={0.04}
        />
      </mesh>

      {/* Brushed Gold Foil Shoulder Ring */}
      <mesh position={[0, 0.58, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.422, 0.01, 12, 56]} />
        <meshStandardMaterial
          color="#CFAF60"
          emissive="#5c4714"
          emissiveIntensity={0.14}
          metalness={0.88}
          roughness={0.2}
        />
      </mesh>

      {/* Ribbed Compostable Screw Cap */}
      <group position={[0, 1.12, 0]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.165, 0.17, 0.13, 36]} />
          <meshStandardMaterial
            color={edition === "warli" ? "#1A1D19" : "#132A1E"}
            bumpMap={paperBump}
            bumpScale={0.006}
            roughness={0.54}
          />
        </mesh>
        <mesh position={[0, -0.072, 0]}>
          <cylinderGeometry args={[0.175, 0.175, 0.026, 36]} />
          <meshStandardMaterial color="#C5A55A" metalness={0.8} roughness={0.25} />
        </mesh>
        {Array.from({ length: 18 }).map((_, idx) => {
          const ang = (idx / 18) * Math.PI * 2;
          return (
            <mesh
              key={idx}
              position={[Math.sin(ang) * 0.168, 0.005, Math.cos(ang) * 0.168]}
            >
              <boxGeometry args={[0.012, 0.105, 0.012]} />
              <meshStandardMaterial
                color={edition === "warli" ? "#292E27" : "#1D402E"}
                roughness={0.58}
              />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}

export function SoilAndSprout({ growth = 1 }: { growth?: number }) {
  const clamped = Math.max(0.05, Math.min(1, growth));
  const soilTex = useMemo(() => createSoilTexturePair(), []);
  const leafTex = useMemo(() => createLeafTexturePair(), []);
  const sproutLeafGeo = useMemo(() => buildSculptedLeafGeometry(), []);

  const stemGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(-0.03, 0.28, 0.02),
      new THREE.Vector3(0.02, 0.56, -0.01),
      new THREE.Vector3(0, 0.8, 0),
    ]);
    return new THREE.TubeGeometry(curve, 24, 0.028, 12, false);
  }, []);

  useEffect(() => {
    return () => {
      soilTex.dispose();
      leafTex.dispose();
      sproutLeafGeo.dispose();
      stemGeo.dispose();
    };
  }, [soilTex, leafTex, sproutLeafGeo, stemGeo]);

  return (
    <group position={[0, -0.48, 0]}>
      {/* Rich Textured Organic Loam Mound */}
      <mesh position={[0, -0.08, 0]} scale={[1.6, 0.46, 1.6]} receiveShadow>
        <sphereGeometry
          args={[0.78, 36, 22, 0, Math.PI * 2, 0, Math.PI * 0.54]}
        />
        <meshStandardMaterial
          map={soilTex.map}
          bumpMap={soilTex.bumpMap}
          bumpScale={0.042}
          roughness={0.94}
        />
      </mesh>
      {[
        [-0.34, 0.09, 0.25, 0.065],
        [0.3, 0.08, -0.19, 0.055],
        [-0.15, 0.15, -0.27, 0.048],
        [0.22, 0.13, 0.27, 0.058],
      ].map(([x, y, z, r], i) => (
        <mesh key={i} position={[x, y, z]} castShadow>
          <dodecahedronGeometry args={[r, 1]} />
          <meshStandardMaterial
            map={soilTex.map}
            bumpMap={soilTex.bumpMap}
            bumpScale={0.03}
            roughness={0.95}
          />
        </mesh>
      ))}

      {/* Emerging Botanical Sprout */}
      <group scale={[clamped, clamped, clamped]}>
        <mesh geometry={stemGeo} castShadow>
          <meshStandardMaterial color="#4D8B5B" roughness={0.55} />
        </mesh>
        <mesh
          geometry={sproutLeafGeo}
          position={[-0.24, 0.78, 0.03]}
          rotation={[0.45, 0.2, 0.95]}
          scale={[0.27, 0.27, 0.27]}
          castShadow
        >
          <meshPhysicalMaterial
            map={leafTex.map}
            bumpMap={leafTex.bumpMap}
            bumpScale={0.02}
            emissive="#1a402a"
            emissiveIntensity={0.14}
            roughness={0.4}
            side={THREE.DoubleSide}
          />
        </mesh>
        <mesh
          geometry={sproutLeafGeo}
          position={[0.26, 0.84, -0.02]}
          rotation={[0.38, -0.25, -0.92]}
          scale={[0.3, 0.3, 0.3]}
          castShadow
        >
          <meshPhysicalMaterial
            map={leafTex.map}
            bumpMap={leafTex.bumpMap}
            bumpScale={0.02}
            emissive="#1a402a"
            emissiveIntensity={0.14}
            roughness={0.4}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>
    </group>
  );
}

/**
 * High-contrast, beveled multi-part 3D models for all 12 Green Minds India product GLB slots.
 */
export function ProductPlaceholderMesh({
  glbSlot,
  scale = 1,
}: {
  glbSlot: string;
  scale?: number;
}) {
  const paperBump = useMemo(() => createPaperBumpTexture(), []);
  const preformGeo = useMemo(() => buildPreformLatheGeometry(), []);
  const soilTex = useMemo(() => createSoilTexturePair(), []);

  const shapes = useMemo(
    () => ({
      bagBody: buildBeveledRectGeometry(0.88, 0.96, 0.34, 0.05, 0.024),
      bagCuff: buildBeveledRectGeometry(0.91, 0.12, 0.36, 0.03, 0.015),
      groceryBody: buildBeveledRectGeometry(0.8, 1.04, 0.42, 0.04, 0.022),
      foodTray: buildBeveledRectGeometry(1.16, 0.3, 0.86, 0.08, 0.03),
      foodLid: buildBeveledRectGeometry(1.18, 0.22, 0.88, 0.08, 0.03),
      courierBody: buildBeveledRectGeometry(0.9, 1.04, 0.14, 0.04, 0.02),
      garmentBody: buildBeveledRectGeometry(0.9, 1.12, 0.13, 0.06, 0.022),
      apparelBody: buildBeveledRectGeometry(0.86, 1.0, 0.15, 0.05, 0.02),
      bioBody: buildBeveledRectGeometry(0.8, 1.02, 0.32, 0.06, 0.025),
    }),
    []
  );

  useEffect(() => {
    return () => {
      paperBump.dispose();
      preformGeo.dispose();
      soilTex.dispose();
      Object.values(shapes).forEach((g) => g.dispose());
    };
  }, [paperBump, preformGeo, soilTex, shapes]);

  switch (glbSlot) {
    case "compostable-bottle-system":
      return <PremiumBottle1L edition="warli" scale={scale * 0.76} />;

    case "caps-and-preforms":
      return (
        <group scale={scale}>
          <group position={[-0.36, -0.2, 0.08]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.23, 0.24, 0.19, 36]} />
              <meshStandardMaterial
                color="#132A1E"
                bumpMap={paperBump}
                bumpScale={0.008}
                roughness={0.5}
              />
            </mesh>
            <mesh position={[0, -0.105, 0]}>
              <cylinderGeometry args={[0.245, 0.245, 0.03, 36]} />
              <meshStandardMaterial
                color="#C5A55A"
                metalness={0.78}
                roughness={0.26}
              />
            </mesh>
            {Array.from({ length: 16 }).map((_, i) => {
              const a = (i / 16) * Math.PI * 2;
              return (
                <mesh
                  key={i}
                  position={[Math.sin(a) * 0.236, 0.005, Math.cos(a) * 0.236]}
                >
                  <boxGeometry args={[0.015, 0.16, 0.015]} />
                  <meshStandardMaterial color="#234D38" roughness={0.52} />
                </mesh>
              );
            })}
          </group>
          <mesh geometry={preformGeo} position={[0.28, -0.02, 0]} castShadow>
            <meshPhysicalMaterial
              color="#CFE1C9"
              roughness={0.26}
              transmission={0.34}
              thickness={0.4}
              ior={1.45}
              clearcoat={0.32}
            />
          </mesh>
        </group>
      );

    case "compostable-stretch-film":
      return (
        <group scale={scale} rotation={[0.22, 0.35, 0.14]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.42, 0.42, 1.12, 42]} />
            <meshPhysicalMaterial
              color="#D2E4C8"
              roughness={0.34}
              clearcoat={0.32}
              transmission={0.18}
              thickness={0.45}
              bumpMap={paperBump}
              bumpScale={0.005}
            />
          </mesh>
          <mesh>
            <cylinderGeometry args={[0.178, 0.178, 1.24, 32]} />
            <meshStandardMaterial
              color="#A97F4E"
              bumpMap={paperBump}
              bumpScale={0.018}
              roughness={0.86}
            />
          </mesh>
          <mesh position={[0, 0.625, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.12, 0.178, 32]} />
            <meshStandardMaterial
              color="#163827"
              roughness={0.8}
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh position={[0.41, 0, 0.18]} rotation={[0, -0.2, 0]}>
            <boxGeometry args={[0.015, 1.08, 0.38]} />
            <meshPhysicalMaterial
              color="#DCEBD2"
              transparent
              opacity={0.78}
              roughness={0.34}
            />
          </mesh>
        </group>
      );

    case "compostable-food-packaging":
      return (
        <group scale={scale} rotation={[0.14, -0.26, 0]}>
          <mesh
            geometry={shapes.foodTray}
            position={[0, -0.14, 0]}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial
              color="#CBAF84"
              bumpMap={paperBump}
              bumpScale={0.018}
              roughness={0.86}
            />
          </mesh>
          <mesh position={[0, 0.015, 0]}>
            <boxGeometry args={[1.22, 0.045, 0.92]} />
            <meshStandardMaterial
              color="#DCC8A6"
              bumpMap={paperBump}
              bumpScale={0.015}
              roughness={0.84}
            />
          </mesh>
          <mesh
            geometry={shapes.foodLid}
            position={[0, 0.15, -0.02]}
            rotation={[-0.08, 0, 0]}
            castShadow
          >
            <meshStandardMaterial
              color="#F3ECDA"
              bumpMap={paperBump}
              bumpScale={0.015}
              roughness={0.82}
            />
          </mesh>
          {[-0.3, 0, 0.3].map((x) => (
            <mesh key={x} position={[x, 0.27, -0.02]}>
              <boxGeometry args={[0.14, 0.03, 0.72]} />
              <meshStandardMaterial color="#DFD4BE" roughness={0.85} />
            </mesh>
          ))}
          <mesh position={[0, 0.03, 0]}>
            <boxGeometry args={[0.36, 0.54, 0.91]} />
            <meshStandardMaterial
              color="#163827"
              bumpMap={paperBump}
              bumpScale={0.01}
              roughness={0.76}
            />
          </mesh>
          <mesh position={[0, 0.03, 0]}>
            <boxGeometry args={[0.38, 0.025, 0.92]} />
            <meshStandardMaterial color="#C5A55A" metalness={0.75} roughness={0.28} />
          </mesh>
        </group>
      );

    case "plant-grow-bags":
      return (
        <group scale={scale}>
          <mesh position={[0, -0.08, 0]} castShadow>
            <cylinderGeometry args={[0.46, 0.42, 0.88, 32]} />
            <meshStandardMaterial
              color="#183A28"
              bumpMap={paperBump}
              bumpScale={0.022}
              roughness={0.86}
            />
          </mesh>
          <mesh position={[0, 0.36, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.46, 0.038, 12, 36]} />
            <meshStandardMaterial
              color="#2D6A4F"
              bumpMap={paperBump}
              bumpScale={0.015}
              roughness={0.82}
            />
          </mesh>
          <mesh position={[0, 0.28, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.44, 32]} />
            <meshStandardMaterial
              map={soilTex.map}
              bumpMap={soilTex.bumpMap}
              bumpScale={0.03}
              roughness={0.95}
            />
          </mesh>
          {[-0.22, 0, 0.22].map((x) => (
            <mesh key={x} position={[x, -0.34, 0.43]}>
              <torusGeometry args={[0.026, 0.008, 8, 16]} />
              <meshStandardMaterial
                color="#C5A55A"
                metalness={0.78}
                roughness={0.28}
              />
            </mesh>
          ))}
        </group>
      );

    case "biomedical-waste-bags":
      return (
        <group scale={scale}>
          <mesh geometry={shapes.bioBody} position={[0, -0.06, 0]} castShadow>
            <meshPhysicalMaterial
              color="#D4AC4B"
              bumpMap={paperBump}
              bumpScale={0.01}
              roughness={0.54}
              clearcoat={0.14}
            />
          </mesh>
          <mesh position={[0, 0.46, 0]}>
            <boxGeometry args={[0.82, 0.1, 0.33]} />
            <meshStandardMaterial color="#132A1E" roughness={0.62} />
          </mesh>
          <mesh position={[0, 0.1, 0.162]}>
            <boxGeometry args={[0.74, 0.14, 0.014]} />
            <meshStandardMaterial color="#132A1E" roughness={0.68} />
          </mesh>
        </group>
      );

    case "garbage-bags":
      return (
        <group scale={scale} rotation={[0.18, 0.24, 0.08]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.31, 0.31, 0.94, 36]} />
            <meshPhysicalMaterial
              color="#163827"
              bumpMap={paperBump}
              bumpScale={0.01}
              roughness={0.58}
              clearcoat={0.1}
            />
          </mesh>
          <mesh>
            <cylinderGeometry args={[0.317, 0.317, 0.24, 36]} />
            <meshStandardMaterial
              color="#EFE8D6"
              bumpMap={paperBump}
              bumpScale={0.014}
              roughness={0.84}
            />
          </mesh>
          <mesh position={[0, 0.12, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.318, 0.007, 8, 36]} />
            <meshStandardMaterial color="#C5A55A" metalness={0.7} roughness={0.3} />
          </mesh>
          <mesh position={[0.29, 0.04, 0.12]} rotation={[0, -0.25, 0]}>
            <boxGeometry args={[0.02, 0.88, 0.26]} />
            <meshStandardMaterial color="#224A35" roughness={0.62} />
          </mesh>
        </group>
      );

    case "courier-bags":
      return (
        <group scale={scale} rotation={[0.05, -0.22, 0]}>
          <mesh geometry={shapes.courierBody} position={[0, -0.06, 0]} castShadow>
            <meshStandardMaterial
              color="#D8D1BA"
              bumpMap={paperBump}
              bumpScale={0.014}
              roughness={0.78}
            />
          </mesh>
          <mesh position={[0, 0.42, 0.085]} rotation={[0.18, 0, 0]}>
            <boxGeometry args={[0.88, 0.22, 0.028]} />
            <meshStandardMaterial
              color="#163827"
              bumpMap={paperBump}
              bumpScale={0.01}
              roughness={0.72}
            />
          </mesh>
          <mesh position={[0, 0.35, 0.105]}>
            <boxGeometry args={[0.82, 0.028, 0.01]} />
            <meshStandardMaterial color="#C5A55A" metalness={0.7} roughness={0.28} />
          </mesh>
          <mesh position={[0, -0.08, 0.075]}>
            <boxGeometry args={[0.52, 0.36, 0.01]} />
            <meshStandardMaterial color="#FAF8F2" roughness={0.82} />
          </mesh>
        </group>
      );

    case "garment-bags":
      return (
        <group scale={scale}>
          <mesh geometry={shapes.garmentBody} position={[0, -0.06, 0]} castShadow>
            <meshPhysicalMaterial
              color="#D8E6D2"
              bumpMap={paperBump}
              bumpScale={0.008}
              roughness={0.44}
              transparent
              opacity={0.94}
              clearcoat={0.18}
            />
          </mesh>
          <mesh position={[0, -0.06, 0.068]}>
            <boxGeometry args={[0.028, 1.04, 0.012]} />
            <meshStandardMaterial color="#132A1E" roughness={0.65} />
          </mesh>
          <mesh position={[0, 0.5, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.022, 0.022, 0.72, 12]} />
            <meshStandardMaterial color="#9E794B" roughness={0.75} />
          </mesh>
          <mesh position={[0, 0.63, 0]}>
            <torusGeometry args={[0.09, 0.016, 10, 24, Math.PI * 1.25]} />
            <meshStandardMaterial color="#C5A55A" metalness={0.85} roughness={0.22} />
          </mesh>
        </group>
      );

    case "apparel-and-accessories-bags":
      return (
        <group scale={scale}>
          <mesh geometry={shapes.apparelBody} castShadow>
            <meshPhysicalMaterial
              color="#CBE0C5"
              bumpMap={paperBump}
              bumpScale={0.008}
              roughness={0.42}
              transparent
              opacity={0.94}
            />
          </mesh>
          <mesh position={[0, 0.4, 0.078]}>
            <boxGeometry args={[0.82, 0.045, 0.018]} />
            <meshStandardMaterial color="#132A1E" roughness={0.52} />
          </mesh>
          <mesh position={[0, -0.08, 0]}>
            <boxGeometry args={[0.87, 0.24, 0.16]} />
            <meshStandardMaterial
              color="#FAF8F2"
              bumpMap={paperBump}
              bumpScale={0.012}
              roughness={0.84}
            />
          </mesh>
          <mesh position={[0, 0.04, 0]}>
            <boxGeometry args={[0.87, 0.018, 0.162]} />
            <meshStandardMaterial color="#C5A55A" metalness={0.7} roughness={0.3} />
          </mesh>
        </group>
      );

    case "grocery-bags":
      return (
        <group scale={scale} rotation={[0.04, -0.22, 0]}>
          <mesh geometry={shapes.groceryBody} position={[0, -0.05, 0]} castShadow>
            <meshStandardMaterial
              color="#C8AC80"
              bumpMap={paperBump}
              bumpScale={0.02}
              roughness={0.86}
            />
          </mesh>
          {[-0.4, 0.4].map((x) => (
            <mesh key={x} position={[x, -0.05, 0]}>
              <boxGeometry args={[0.015, 0.98, 0.05]} />
              <meshStandardMaterial color="#9E8259" roughness={0.9} />
            </mesh>
          ))}
          <mesh position={[0, 0.05, 0.214]}>
            <circleGeometry args={[0.15, 28]} />
            <meshStandardMaterial color="#183D2B" roughness={0.82} />
          </mesh>
        </group>
      );

    default:
      // Shopping Bags — sculpted beveled retail bag with forest green cuff & gold rope handles
      return (
        <group scale={scale} rotation={[0.05, -0.24, 0]}>
          <mesh geometry={shapes.bagBody} position={[0, -0.08, 0]} castShadow>
            <meshStandardMaterial
              color="#EBE3D2"
              bumpMap={paperBump}
              bumpScale={0.016}
              roughness={0.84}
            />
          </mesh>
          <mesh geometry={shapes.bagCuff} position={[0, 0.36, 0]}>
            <meshStandardMaterial
              color="#163827"
              bumpMap={paperBump}
              bumpScale={0.012}
              roughness={0.78}
            />
          </mesh>
          {[-0.44, 0.44].map((x) => (
            <mesh key={x} position={[x, -0.08, 0]}>
              <boxGeometry args={[0.015, 0.88, 0.04]} />
              <meshStandardMaterial color="#C6BC9F" roughness={0.88} />
            </mesh>
          ))}
          <mesh position={[0, -0.06, 0.172]}>
            <circleGeometry args={[0.12, 28]} />
            <meshStandardMaterial color="#163827" roughness={0.82} />
          </mesh>
          {[-0.1, 0.1].map((z) => (
            <mesh key={z} position={[0, 0.43, z]}>
              <torusGeometry args={[0.17, 0.018, 10, 28, Math.PI]} />
              <meshStandardMaterial
                color="#C5A55A"
                metalness={0.45}
                roughness={0.55}
              />
            </mesh>
          ))}
        </group>
      );
  }
}
