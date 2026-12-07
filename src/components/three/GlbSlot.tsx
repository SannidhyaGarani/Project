"use client";

import React, { Component, Suspense } from "react";
import { useGLTF } from "@react-three/drei";

interface GlbModelProps {
  url: string;
  scale?: number;
}

function LoadedGlb({ url, scale = 1 }: GlbModelProps) {
  const gltf = useGLTF(url);
  return <primitive object={gltf.scene.clone()} scale={scale} />;
}

interface BoundaryState {
  hasError: boolean;
}

class GlbErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  BoundaryState
> {
  state: BoundaryState = { hasError: false };

  static getDerivedStateFromError(): BoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

interface GlbSlotProps {
  slot: string;
  modelUrl: string | null;
  scale?: number;
  fallback: React.ReactNode;
}

/**
 * Stable replaceable GLB slot wrapper.
 * Renders the supplied .glb file when `modelUrl` is non-null in src/content/site.ts,
 * falling back cleanly to the procedural placeholder until real models are provided.
 */
export function GlbSlot({ slot, modelUrl, scale = 1, fallback }: GlbSlotProps) {
  if (!modelUrl) {
    return <group name={`glb-slot-${slot}`}>{fallback}</group>;
  }

  return (
    <group name={`glb-slot-${slot}`}>
      <GlbErrorBoundary fallback={fallback}>
        <Suspense fallback={fallback}>
          <LoadedGlb url={modelUrl} scale={scale} />
        </Suspense>
      </GlbErrorBoundary>
    </group>
  );
}
