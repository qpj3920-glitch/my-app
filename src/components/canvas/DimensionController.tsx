"use client";

import { useCallback, useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import gsap from "gsap";
import { dimensionState, neonCyan, neonMagenta, palette } from "@/lib/palette";
import { shockwaveFragment, shockwaveVertex } from "@/lib/shaders";
import { useExperienceStore } from "@/store/useExperienceStore";
import { sfx } from "@/lib/sfx";
import { flashScreen } from "@/lib/flash";
import { DIMENSION_EVENT } from "@/lib/dimensionSwitch";

const ORIGIN = new THREE.Vector3(-3.15, 0.99, -3.6);

export default function DimensionController() {
  const arm = useRef<THREE.Group>(null);
  const handle = useRef<THREE.Group>(null);
  const indicator = useRef<THREE.MeshStandardMaterial>(null);
  const wave = useRef<THREE.Mesh>(null);
  const waveLight = useRef<THREE.PointLight>(null);
  const switching = useRef(false);

  const uniforms = useMemo(
    () => ({
      uProgress: { value: 0 },
      uTime: { value: 0 },
      uColorA: { value: neonCyan.clone() },
      uColorB: { value: neonMagenta.clone() },
    }),
    [],
  );

  const toggle = useCallback(() => {
    const state = useExperienceStore.getState();
    if (state.phase !== "exploring" || switching.current) return;

    switching.current = true;
    const next = state.dimension === "day" ? "cyberpunk" : "day";
    state.setDimension(next);
    sfx.switch();
    flashScreen(0.18, 0.85);

    if (handle.current) {
      handle.current.getWorldPosition(dimensionState.origin);
      dimensionState.origin.y += 0.05;
    } else {
      dimensionState.origin.copy(ORIGIN);
    }

    dimensionState.wave = 0;
    dimensionState.switching = true;

    if (arm.current) {
      gsap
        .timeline()
        .to(arm.current.rotation, { z: 0.62, duration: 0.2, ease: "power2.in" })
        .to(arm.current.rotation, { z: -0.5, duration: 0.26, ease: "back.out(2.4)" })
        .to(arm.current.rotation, { z: 0, duration: 0.55, ease: "power2.inOut" });
    }

    gsap.to(dimensionState, {
      blend: next === "cyberpunk" ? 1 : 0,
      duration: 1.8,
      ease: "power2.inOut",
    });

    gsap.fromTo(
      dimensionState,
      { wave: 0 },
      {
        wave: 1,
        duration: 2.4,
        ease: "power1.out",
        onComplete: () => {
          dimensionState.wave = 0;
          dimensionState.switching = false;
          switching.current = false;
        },
      },
    );
  }, []);

  useEffect(() => {
    const handler = () => toggle();
    window.addEventListener(DIMENSION_EVENT, handler);
    return () => window.removeEventListener(DIMENSION_EVENT, handler);
  }, [toggle]);

  useFrame((state) => {
    const time = state.clock.elapsedTime;
    if (wave.current) {
      const progress = dimensionState.wave;
      if ((progress > 0.002) !== wave.current.visible) {
        wave.current.visible = progress > 0.002;
      }
      wave.current.position.copy(dimensionState.origin);
      wave.current.scale.setScalar(0.3 + progress * 10.5);
      const material = wave.current.material as THREE.ShaderMaterial;
      material.uniforms.uProgress.value = progress;
      material.uniforms.uTime.value = time;
    }
    if (waveLight.current) {
      waveLight.current.position.copy(dimensionState.origin);
      waveLight.current.intensity = Math.sin(Math.min(1, dimensionState.wave) * Math.PI) * 26;
    }
    if (indicator.current) {
      const target = dimensionState.blend;
      indicator.current.emissive.copy(palette.day.neon).lerp(neonCyan, target);
      indicator.current.emissiveIntensity = 0.8 + target * 3.4;
    }
  });

  return (
    <group>
      <group position={[-3.15, 0.79, -3.6]}>
        <mesh position={[0, 0.03, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.3, 0.06, 0.22]} />
          <meshStandardMaterial color="#1b1c20" roughness={0.45} metalness={0.6} />
        </mesh>
        <mesh position={[0, 0.065, 0]}>
          <boxGeometry args={[0.24, 0.006, 0.16]} />
          <meshStandardMaterial color="#0c0d10" roughness={0.4} metalness={0.7} />
        </mesh>
        <mesh position={[0.1, 0.066, 0.06]}>
          <sphereGeometry args={[0.008, 10, 10]} />
          <meshStandardMaterial
            ref={indicator}
            color="#101216"
            emissive="#ffcc8a"
            emissiveIntensity={0.8}
            toneMapped={false}
          />
        </mesh>

        <group ref={arm} position={[0, 0.075, 0]} rotation={[0, 0, 0]}>
          <mesh position={[0, 0.16, 0]} castShadow>
            <cylinderGeometry args={[0.014, 0.02, 0.32, 12]} />
            <meshStandardMaterial color="#b9bcc4" roughness={0.25} metalness={0.9} />
          </mesh>
          <group ref={handle} position={[0, 0.33, 0]}>
            <mesh castShadow>
              <sphereGeometry args={[0.05, 20, 20]} />
              <meshStandardMaterial color="#d94f5c" roughness={0.3} metalness={0.35} />
            </mesh>
            <mesh position={[0, 0.05, 0]}>
              <sphereGeometry args={[0.048, 20, 20]} />
              <meshStandardMaterial color="#ffb3bb" transparent opacity={0.1} roughness={0.1} />
            </mesh>
          </group>
        </group>

        <mesh
          position={[0, 0.12, 0]}
          onClick={(event) => {
            event.stopPropagation();
            toggle();
          }}
          onPointerOver={(event) => {
            event.stopPropagation();
            document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => {
            document.body.style.cursor = "auto";
          }}
        >
          <boxGeometry args={[0.56, 0.5, 0.42]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      </group>

      <mesh ref={wave} position={ORIGIN} visible={false}>
        <sphereGeometry args={[1, 48, 32]} />
        <shaderMaterial
          vertexShader={shockwaveVertex}
          fragmentShader={shockwaveFragment}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <pointLight ref={waveLight} position={ORIGIN} color="#6fe9ff" intensity={0} distance={9} decay={2} />
    </group>
  );
}
