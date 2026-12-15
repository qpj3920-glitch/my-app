"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Center, Sparkles, Text3D, useCursor, useProgress } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import gsap from "gsap";
import { cameraPresets } from "@/lib/palette";
import { useExperienceStore } from "@/store/useExperienceStore";
import { flashScreen } from "@/lib/flash";
import { ENTER_WORLD_EVENT } from "@/lib/enterWorld";
import { sfx } from "@/lib/sfx";
import { screenGlowFragment, screenGlowVertex } from "@/lib/shaders";

const BOLD = "/fonts/helvetiker_bold.typeface.json";
const REGULAR = "/fonts/helvetiker_regular.typeface.json";
const PORTAL = new THREE.Vector3(0, 1.05, 3.9);

function Halo() {
  const material = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color("#ff9e64") },
      uIntensity: { value: 0.36 },
      uTime: { value: 0 },
    }),
    [],
  );

  useFrame((state) => {
    if (material.current) material.current.uniforms.uTime.value = state.clock.elapsedTime;
  });

  return (
    <mesh position={[0, 0, -0.9]}>
      <planeGeometry args={[6.2, 6.2]} />
      <shaderMaterial
        ref={material}
        vertexShader={screenGlowVertex}
        fragmentShader={screenGlowFragment}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}

function Core() {
  return (
    <group>
      <mesh>
        <icosahedronGeometry args={[0.26, 1]} />
        <meshStandardMaterial
          color="#ffd9b0"
          emissive="#ff9b52"
          emissiveIntensity={3.2}
          roughness={0.25}
          metalness={0.1}
        />
      </mesh>
      <mesh scale={1.32}>
        <icosahedronGeometry args={[0.26, 1]} />
        <meshBasicMaterial color="#ffcf9a" wireframe transparent opacity={0.16} />
      </mesh>
      <pointLight color="#ffb27a" intensity={4.5} distance={6} decay={2} />
    </group>
  );
}

function Rings() {
  const group = useRef<THREE.Group>(null);
  const busy = useRef(false);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (!group.current) return;
    group.current.rotation.y += delta * 0.24;
    group.current.rotation.x = Math.sin(t * 0.28) * 0.17;
    if (!busy.current) {
      group.current.scale.setScalar(1 + Math.sin(t * 1.1) * 0.008);
    }
    group.current.children.forEach((child, index) => {
      child.rotation.z += delta * (0.1 + index * 0.05) * (index % 2 === 0 ? 1 : -1);
    });
  });

  return (
    <group ref={group}>
      {[1.12, 1.28, 0.98].map((radius, index) => (
        <mesh key={radius} rotation={[index * 0.9, index * 0.5, index * 0.3]}>
          <torusGeometry args={[radius, index === 2 ? 0.012 : 0.006, 8, 128]} />
          <meshStandardMaterial
            color="#f3e2c8"
            emissive="#ffae6b"
            emissiveIntensity={index === 2 ? 1.4 : 0.8}
            roughness={0.3}
            metalness={0.4}
            transparent
            opacity={0.86}
          />
        </mesh>
      ))}
    </group>
  );
}

export default function Preloader3D() {
  const camera = useThree((state) => state.camera) as THREE.PerspectiveCamera;
  const phase = useExperienceStore((state) => state.phase);
  const progress = useExperienceStore((state) => state.progress);
  const setProgress = useExperienceStore((state) => state.setProgress);
  const setPhase = useExperienceStore((state) => state.setPhase);
  const { progress: assets, active } = useProgress();
  const latest = useRef({ assets, active });
  latest.current = { assets, active };

  const [hovered, setHovered] = useState(false);
  useCursor(hovered);

  const text = useRef<THREE.Group>(null);
  const button = useRef<THREE.Group>(null);
  const rings = useRef<THREE.Group>(null);
  const core = useRef<THREE.Group>(null);
  const busy = useRef(false);
  const enterFn = useRef<() => void>(() => {});

  useEffect(() => {
    camera.position.set(0, 0.82, 6.85);
    camera.fov = 50;
    camera.updateProjectionMatrix();
    camera.lookAt(PORTAL);
  }, [camera]);

  useEffect(() => {
    const start = performance.now();
    let current = 0;
    const id = window.setInterval(() => {
      const elapsed = (performance.now() - start) / 1000;
      const snapshot = latest.current;
      const assetTarget = snapshot.active ? Math.min(snapshot.assets * 0.92, 86) : 100;
      const timeTarget = Math.min(100, 6 + elapsed * 48);
      let target = Math.min(assetTarget, timeTarget);
      if (snapshot.active && target > 86) target = 86;
      current += (target - current) * 0.2;
      if (snapshot.active && current > 86) current = 86;

      if (!snapshot.active && elapsed > 2.0 && current > 97.5) {
        setProgress(100);
        if (useExperienceStore.getState().phase === "loading") setPhase("ready");
        window.clearInterval(id);
        return;
      }
      setProgress(current);
    }, 90);
    return () => window.clearInterval(id);
  }, [setPhase, setProgress]);

  const enterRoom = () => {
    const state = useExperienceStore.getState();
    if (state.phase !== "ready" || busy.current) return;
    busy.current = true;
    state.setPhase("transitioning");
    sfx.success();
    flashScreen(0.96, 1.5);

    const look = { x: PORTAL.x, y: PORTAL.y, z: PORTAL.z };
    const tl = gsap.timeline({
      onComplete: () => {
        state.setPhase("exploring");
        state.markEntered();
      },
    });

    if (text.current && button.current) {
      tl.to(
        [text.current.scale, button.current.scale],
        { x: 0.001, y: 0.001, z: 0.001, duration: 0.32, ease: "power2.in" },
        0,
      );
    }
    if (rings.current) {
      tl.to(
        rings.current.scale,
        { x: 1.5, y: 1.5, z: 1.5, duration: 1.1, ease: "power2.out" },
        0,
      );
      tl.call(
        () => {
          if (rings.current) rings.current.visible = false;
        },
        undefined,
        1.0,
      );
    }
    if (core.current) {
      tl.to(core.current.scale, { x: 2.6, y: 2.6, z: 2.6, duration: 0.9, ease: "power2.in" }, 0);
      tl.call(
        () => {
          if (core.current) core.current.visible = false;
        },
        undefined,
        0.95,
      );
    }

    tl.to(
      camera.position,
      {
        x: cameraPresets.overview.position[0],
        y: cameraPresets.overview.position[1],
        z: cameraPresets.overview.position[2],
        duration: 2.0,
        ease: "power2.inOut",
      },
      0.18,
    );
    tl.to(
      look,
      {
        x: cameraPresets.overview.target[0],
        y: cameraPresets.overview.target[1],
        z: cameraPresets.overview.target[2],
        duration: 2.0,
        ease: "power2.inOut",
        onUpdate: () => camera.lookAt(look.x, look.y, look.z),
      },
      0.18,
    );
  };

  enterFn.current = enterRoom;

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Enter" && !event.repeat) enterFn.current();
    };
    const onEnterRequest = () => enterFn.current();
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener(ENTER_WORLD_EVENT, onEnterRequest);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener(ENTER_WORLD_EVENT, onEnterRequest);
    };
  }, []);

  const percent = Math.min(100, Math.round(progress / 5) * 5);
  const done = phase === "ready" || phase === "transitioning";

  return (
    <group position={PORTAL}>
      <Halo />
      <Sparkles count={110} scale={[7, 4.4, 3]} size={2.2} speed={0.28} opacity={0.55} color="#e8d4b2" />
      <group ref={rings}>
        <Rings />
      </group>
      <group ref={core}>
        <Core />
      </group>

      <Suspense fallback={null}>
        {!done ? (
          <group ref={text} position={[0, 0.05, 0.5]}>
            <Center>
              <Text3D
                font={BOLD}
                size={0.3}
                height={0.022}
                bevelEnabled
                bevelSize={0.003}
                bevelThickness={0.003}
                curveSegments={4}
              >
                {`${percent}%`}
                <meshStandardMaterial
                  color="#f7ecda"
                  emissive="#ffb26b"
                  emissiveIntensity={0.45}
                  roughness={0.35}
                  metalness={0.2}
                />
              </Text3D>
            </Center>
            <Suspense fallback={null}>
              <Center position={[0, -0.44, 0]}>
                <Text3D font={REGULAR} size={0.036} height={0.004} letterSpacing={0.16}>
                  SYNTHESISING THE ROOM
                  <meshBasicMaterial color="#c9b395" transparent opacity={0.6} />
                </Text3D>
              </Center>
            </Suspense>
          </group>
        ) : null}

        {phase === "ready" ? (
          <group
            ref={button}
            position={[0, 0.02, 0.52]}
            onClick={enterRoom}
            onPointerOver={(event) => {
              event.stopPropagation();
              setHovered(true);
              sfx.hover();
            }}
            onPointerOut={() => setHovered(false)}
          >
            <mesh position={[0, 0, 0.02]}>
              <planeGeometry args={[2.1, 0.75]} />
              <meshBasicMaterial transparent opacity={0} depthWrite={false} />
            </mesh>
            <mesh position={[0, 0.01, -0.06]}>
              <planeGeometry args={[1.45, 0.46]} />
              <meshBasicMaterial
                color="#ff9d5c"
                transparent
                opacity={hovered ? 0.22 : 0.09}
                depthWrite={false}
                blending={THREE.AdditiveBlending}
              />
            </mesh>
            <Center>
              <Text3D
                font={BOLD}
                size={0.105}
                height={0.014}
                bevelEnabled
                bevelSize={0.002}
                bevelThickness={0.002}
                letterSpacing={0.03}
              >
                ENTER WORLD
                <meshStandardMaterial
                  color="#fff4e1"
                  emissive="#ffb676"
                  emissiveIntensity={hovered ? 1.8 : 0.65}
                  roughness={0.3}
                  metalness={0.2}
                />
              </Text3D>
            </Center>
            <mesh position={[0, -0.115, 0]}>
              <boxGeometry args={[hovered ? 0.92 : 0.72, 0.0022, 0.0022]} />
              <meshBasicMaterial color="#ffc48d" transparent opacity={hovered ? 0.95 : 0.5} />
            </mesh>
            <Center position={[0, -0.27, 0]}>
              <Text3D font={REGULAR} size={0.026} height={0.003} letterSpacing={0.14}>
                CLICK OR PRESS ENTER
                <meshBasicMaterial color="#bda88b" transparent opacity={0.55} />
              </Text3D>
            </Center>
          </group>
        ) : null}
      </Suspense>
    </group>
  );
}
