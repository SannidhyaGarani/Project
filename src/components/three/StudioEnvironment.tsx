"use client";

import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";

/**
 * Generates an offline, zero-network procedural daylight studio environment map
 * using Three.js PMREMGenerator and attaches it declaratively to `scene.environment`.
 */
export function StudioEnvironment({ intensity = 0.7 }: { intensity?: number }) {
  const gl = useThree((s) => s.gl);

  const envResources = useMemo(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    pmrem.compileEquirectangularShader();

    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color("#f5f1e6");

    const skyGeo = new THREE.SphereGeometry(20, 32, 24);
    const skyMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#faf7ef").multiplyScalar(intensity + 0.3),
      side: THREE.BackSide,
    });
    envScene.add(new THREE.Mesh(skyGeo, skyMat));

    const keyPanelGeo = new THREE.PlaneGeometry(14, 10);
    const keyPanelMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#fffaf0").multiplyScalar(1.2 * intensity + 0.3),
      side: THREE.DoubleSide,
    });
    const keyPanel = new THREE.Mesh(keyPanelGeo, keyPanelMat);
    keyPanel.position.set(7, 8, 7);
    keyPanel.lookAt(0, 0, 0);
    envScene.add(keyPanel);

    const bounceGeo = new THREE.PlaneGeometry(16, 10);
    const bounceMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#d8e6cf").multiplyScalar(intensity + 0.25),
      side: THREE.DoubleSide,
    });
    const bouncePanel = new THREE.Mesh(bounceGeo, bounceMat);
    bouncePanel.position.set(-8, 1, -4);
    bouncePanel.lookAt(0, 0, 0);
    envScene.add(bouncePanel);

    const rimGeo = new THREE.PlaneGeometry(10, 3);
    const rimMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#f3e2b8").multiplyScalar(intensity + 0.35),
      side: THREE.DoubleSide,
    });
    const rimPanel = new THREE.Mesh(rimGeo, rimMat);
    rimPanel.position.set(0, 10, -8);
    rimPanel.lookAt(0, 0, 0);
    envScene.add(rimPanel);

    const renderTarget = pmrem.fromScene(envScene, 0.04);

    skyGeo.dispose();
    skyMat.dispose();
    keyPanelGeo.dispose();
    keyPanelMat.dispose();
    bounceGeo.dispose();
    bounceMat.dispose();
    rimGeo.dispose();
    rimMat.dispose();
    pmrem.dispose();

    return renderTarget;
  }, [gl, intensity]);

  useEffect(() => {
    return () => {
      envResources.dispose();
    };
  }, [envResources]);

  return <primitive object={envResources.texture} attach="environment" />;
}
