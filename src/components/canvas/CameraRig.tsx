"use client";

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import gsap from "gsap";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { cameraPresets } from "@/lib/palette";
import { useExperienceStore } from "@/store/useExperienceStore";
import { sfx } from "@/lib/sfx";

export default function CameraRig() {
  const camera = useThree((state) => state.camera) as THREE.PerspectiveCamera;
  const controls = useRef<OrbitControlsImpl>(null);
  const phase = useExperienceStore((state) => state.phase);
  const focus = useExperienceStore((state) => state.cameraFocus);
  const setFocus = useExperienceStore((state) => state.setCameraFocus);

  const target = useRef(new THREE.Vector3(...cameraPresets.overview.target));
  const mode = useRef<"orbit" | "focus" | "flight">("orbit");
  const tween = useRef<gsap.core.Timeline | null>(null);
  const entered = useRef(false);

  useEffect(() => {
    if (phase !== "exploring") return;
    camera.position.set(...cameraPresets.overview.position);
    camera.lookAt(target.current);
    camera.updateProjectionMatrix();
  }, [camera, phase]);

  useEffect(() => {
    if (controls.current) controls.current.enabled = false;
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      const current = useExperienceStore.getState();
      if (current.phase !== "exploring" || current.cameraFocus === "overview") return;
      sfx.back();
      setFocus("overview");
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [setFocus]);

  useEffect(() => {
    if (phase !== "exploring") return;
    const preset = cameraPresets[focus];
    const orbit = controls.current;

    tween.current?.kill();
    mode.current = "flight";
    if (orbit) orbit.enabled = false;

    const tl = gsap.timeline({
      defaults: { ease: "power3.inOut" },
      onComplete: () => {
        mode.current = focus === "overview" ? "orbit" : "focus";
        entered.current = true;
        if (orbit) {
          orbit.target.copy(target.current);
          orbit.enabled = focus === "overview";
          orbit.update();
        }
      },
    });

    tl.to(
      camera.position,
      {
        x: preset.position[0],
        y: preset.position[1],
        z: preset.position[2],
        duration: 1.85,
      },
      0,
    );
    tl.to(
      target.current,
      {
        x: preset.target[0],
        y: preset.target[1],
        z: preset.target[2],
        duration: 1.85,
        onUpdate: () => {
          if (orbit && mode.current === "flight") orbit.target.copy(target.current);
        },
      },
      0,
    );
    tl.to(
      camera,
      {
        fov: preset.fov,
        duration: 1.85,
        ease: "power2.inOut",
        onUpdate: () => camera.updateProjectionMatrix(),
      },
      0,
    );

    tween.current = tl;
    return () => {
      tl.kill();
    };
  }, [focus, phase, camera]);

  useFrame((state, delta) => {
    if (!entered.current || phase !== "exploring") return;

    if (mode.current === "focus") {
      const preset = cameraPresets[focus];
      const damp = 1 - Math.exp(-3.4 * Math.min(delta, 0.1));
      const px = state.pointer.x;
      const py = state.pointer.y;

      camera.position.x += (preset.position[0] + px * 0.06 - camera.position.x) * damp;
      camera.position.y += (preset.position[1] + py * 0.035 - camera.position.y) * damp;
      camera.position.z += (preset.position[2] - camera.position.z) * damp;

      target.current.x += (preset.target[0] + px * 0.034 - target.current.x) * damp;
      target.current.y += (preset.target[1] + py * 0.02 - target.current.y) * damp;
      target.current.z += (preset.target[2] - target.current.z) * damp;

      camera.lookAt(target.current);
    }
  });

  return (
    <OrbitControls
      ref={controls}
      enablePan={false}
      enableZoom={phase === "exploring"}
      enableDamping
      dampingFactor={0.06}
      rotateSpeed={0.45}
      zoomSpeed={0.7}
      minDistance={cameraPresets.overview.minDistance}
      maxDistance={cameraPresets.overview.maxDistance}
      minPolarAngle={0.72}
      maxPolarAngle={1.5}
      minAzimuthAngle={-0.75}
      maxAzimuthAngle={0.8}
      target={cameraPresets.overview.target}
    />
  );
}
