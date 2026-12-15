"use client";

import { Suspense, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import CameraRig from "@/components/canvas/CameraRig";
import PostProcessingEffects from "@/components/canvas/PostProcessingEffects";
import Preloader3D from "@/components/canvas/Preloader3D";
import EnvironmentWorld from "@/components/canvas/EnvironmentWorld";
import DiegeticScreens from "@/components/canvas/DiegeticScreens";
import DimensionController from "@/components/canvas/DimensionController";
import PhysicsPlayground from "@/components/canvas/PhysicsPlayground";
import SpatialAudioManager from "@/components/audio/SpatialAudioManager";
import { dimensionState, palette } from "@/lib/palette";
import { useExperienceStore } from "@/store/useExperienceStore";
import { useMediaQuery } from "@/lib/useMedia";

function Atmosphere() {
  const scene = useThree((state) => state.scene);
  const background = useMemo(() => new THREE.Color(), []);
  const fogColor = useMemo(() => new THREE.Color(), []);

  useFrame(() => {
    const blend = dimensionState.blend;
    background.copy(palette.day.bg).lerp(palette.night.bg, blend);
    if (scene.background instanceof THREE.Color) scene.background.copy(background);

    const fog = scene.fog as THREE.Fog | null;
    if (fog) {
      fogColor.copy(palette.day.fog).lerp(palette.night.fog, blend);
      fog.color.copy(fogColor);
      fog.near = 8 - blend * 4;
      fog.far = 28 - blend * 12;
    }
  });

  return null;
}

function Lights() {
  const sun = useRef<THREE.DirectionalLight>(null);
  const ambient = useRef<THREE.AmbientLight>(null);
  const hemi = useRef<THREE.HemisphereLight>(null);
  const windowGlow = useRef<THREE.PointLight>(null);
  const neonCyan = useRef<THREE.PointLight>(null);
  const neonMagenta = useRef<THREE.PointLight>(null);

  const colors = useMemo(
    () => ({
      sunDay: new THREE.Color("#ffd7a4"),
      sunNight: new THREE.Color("#7d9dff"),
      ambientDay: new THREE.Color("#fff0dd"),
      ambientNight: new THREE.Color("#5a6ea8"),
      windowDay: new THREE.Color("#ffe1b3"),
      windowNight: new THREE.Color("#5d82ff"),
    }),
    [],
  );

  useFrame((state) => {
    const blend = dimensionState.blend;
    const time = state.clock.elapsedTime;

    if (sun.current) {
      sun.current.color.copy(colors.sunDay).lerp(colors.sunNight, blend);
      sun.current.intensity = 2.9 * (1 - blend) + 0.42 * blend;
      sun.current.position.set(4.8 - blend * 8.5, 5.4 - blend * 1.6, -1.2 - blend * 2.8);
    }
    if (ambient.current) {
      ambient.current.color.copy(colors.ambientDay).lerp(colors.ambientNight, blend);
      ambient.current.intensity = 0.58 * (1 - blend) + 0.16 * blend;
    }
    if (hemi.current) {
      hemi.current.intensity = 0.55 * (1 - blend) + 0.26 * blend;
    }
    if (windowGlow.current) {
      windowGlow.current.color.copy(colors.windowDay).lerp(colors.windowNight, blend);
      windowGlow.current.intensity = 1.6 * (1 - blend) + 2.4 * blend;
    }
    if (neonCyan.current) {
      neonCyan.current.intensity = blend * (6.4 + Math.sin(time * 1.4) * 0.5);
    }
    if (neonMagenta.current) {
      neonMagenta.current.intensity = blend * (5.2 + Math.sin(time * 1.1 + 1.2) * 0.6);
    }
  });

  return (
    <group>
      <ambientLight ref={ambient} intensity={0.58} color="#fff0dd" />
      <hemisphereLight ref={hemi} args={["#f6e7d1", "#6b5035", 0.55]} />
      <directionalLight
        ref={sun}
        position={[4.8, 5.4, -1.2]}
        intensity={2.9}
        color="#ffd7a4"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-7.5}
        shadow-camera-right={7.5}
        shadow-camera-top={7.5}
        shadow-camera-bottom={-7.5}
        shadow-camera-near={0.5}
        shadow-camera-far={24}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
      />
      <pointLight ref={windowGlow} position={[4.2, 2.2, -3.4]} color="#ffe1b3" intensity={1.6} distance={7} decay={2} />
      <pointLight ref={neonCyan} position={[-4.9, 2.5, 0.2]} color="#22e6ff" intensity={0} distance={7} decay={2} />
      <pointLight ref={neonMagenta} position={[4.3, 1.35, -3.3]} color="#ff3d81" intensity={0} distance={6} decay={2} />
    </group>
  );
}

export default function SceneContainer() {
  const phase = useExperienceStore((state) => state.phase);
  const mobile = useMediaQuery("(max-width: 760px)");
  const showRoom = phase === "transitioning" || phase === "exploring";

  return (
    <Canvas
      flat
      shadows
      dpr={[1, mobile ? 1.5 : 1.8]}
      gl={{ antialias: false, alpha: false, powerPreference: "high-performance" }}
      camera={{ position: [0, 0.82, 6.85], fov: 50, near: 0.05, far: 60 }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.NoToneMapping;
        gl.toneMappingExposure = 1;
      }}
    >
      <color attach="background" args={["#dfcfb6"]} />
      <fog attach="fog" args={["#e2d2b8", 8, 28]} />

      <Atmosphere />
      <Lights />
      <Suspense fallback={null}>
        <Environment resolution={64} frames={1}>
          <Lightformer form="rect" intensity={1.5} position={[3, 4, 5]} scale={[8, 4, 1]} color="#ffd6a4" />
          <Lightformer form="rect" intensity={0.7} position={[-4, 3, 1]} scale={[4, 3, 1]} color="#9fc6dc" />
          <Lightformer form="rect" intensity={0.45} position={[1, -2, 3]} scale={[6, 2, 1]} color="#8a6b4a" />
        </Environment>
      </Suspense>

      <CameraRig />

      {phase !== "exploring" ? (
        <Suspense fallback={null}>
          <Preloader3D />
        </Suspense>
      ) : null}

      {showRoom ? (
        <group>
          <EnvironmentWorld />
          <DiegeticScreens />
          <DimensionController />
          <Suspense fallback={null}>
            <PhysicsPlayground />
          </Suspense>
        </group>
      ) : null}

      <SpatialAudioManager />
      <PostProcessingEffects />
    </Canvas>
  );
}
