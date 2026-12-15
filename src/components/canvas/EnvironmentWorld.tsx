"use client";

import { useMemo, useRef } from "react";
import { Sparkles } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { dimensionState } from "@/lib/palette";
import { windowFragment, windowVertex } from "@/lib/shaders";
import {
  makeFloorTexture,
  makePosterTexture,
  makeRugTexture,
  makeWallTexture,
  makeWoodTexture,
} from "@/lib/textures";

function WindowSky() {
  const material = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uBlend: { value: 0 },
      uWave: { value: 0 },
      uRain: { value: 1 },
    }),
    [],
  );

  useFrame((state) => {
    if (!material.current) return;
    material.current.uniforms.uTime.value = state.clock.elapsedTime;
    material.current.uniforms.uBlend.value = dimensionState.blend;
    material.current.uniforms.uWave.value = dimensionState.wave;
    material.current.uniforms.uRain.value = 0.35 + dimensionState.blend * 0.9;
  });

  return (
    <mesh position={[3.7, 2.02, -4.47]} renderOrder={1}>
      <planeGeometry args={[3.0, 1.9]} />
      <shaderMaterial
        ref={material}
        vertexShader={windowVertex}
        fragmentShader={windowFragment}
        uniforms={uniforms}
      />
    </mesh>
  );
}

function Neon({
  position,
  size,
  color,
  rotation,
}: {
  position: [number, number, number];
  size: [number, number, number];
  color: string;
  rotation?: [number, number, number];
}) {
  const material = useRef<THREE.MeshStandardMaterial>(null);

  useFrame(() => {
    if (!material.current) return;
    const target = 0.1 + dimensionState.blend * 7.5;
    material.current.emissiveIntensity += (target - material.current.emissiveIntensity) * 0.12;
  });

  return (
    <mesh position={position} rotation={rotation}>
      <boxGeometry args={size} />
      <meshStandardMaterial
        ref={material}
        color="#0c0c0e"
        emissive={color}
        emissiveIntensity={0.1}
        toneMapped={false}
        roughness={0.4}
      />
    </mesh>
  );
}

function Window() {
  const frame = "#3c2b1d";
  return (
    <group>
      <WindowSky />
      <mesh position={[3.7, 2.02, -4.38]}>
        <planeGeometry args={[3.0, 1.9]} />
        <meshPhysicalMaterial
          color="#dfe8ea"
          roughness={0.08}
          metalness={0.0}
          transparent
          opacity={0.1}
          envMapIntensity={0.5}
        />
      </mesh>
      <mesh position={[3.7, 2.98, -4.41]}>
        <boxGeometry args={[3.12, 0.1, 0.12]} />
        <meshStandardMaterial color={frame} roughness={0.6} />
      </mesh>
      <mesh position={[3.7, 1.06, -4.41]}>
        <boxGeometry args={[3.12, 0.08, 0.12]} />
        <meshStandardMaterial color={frame} roughness={0.6} />
      </mesh>
      <mesh position={[5.22, 2.02, -4.41]}>
        <boxGeometry args={[0.1, 1.95, 0.12]} />
        <meshStandardMaterial color={frame} roughness={0.6} />
      </mesh>
      <mesh position={[2.18, 2.02, -4.41]}>
        <boxGeometry args={[0.1, 1.95, 0.12]} />
        <meshStandardMaterial color={frame} roughness={0.6} />
      </mesh>
      <mesh position={[3.7, 2.02, -4.42]}>
        <boxGeometry args={[0.035, 1.9, 0.04]} />
        <meshStandardMaterial color={frame} roughness={0.6} />
      </mesh>
      <mesh position={[3.7, 2.02, -4.42]}>
        <boxGeometry args={[3.0, 0.035, 0.04]} />
        <meshStandardMaterial color={frame} roughness={0.6} />
      </mesh>
      <mesh position={[3.7, 1.0, -4.3]}>
        <boxGeometry args={[3.3, 0.06, 0.3]} />
        <meshStandardMaterial color={frame} roughness={0.55} />
      </mesh>
    </group>
  );
}

function Desk() {
  const wood = useMemo(() => makeWoodTexture(), []);
  return (
    <group>
      <mesh position={[-1.25, 0.755, -3.85]} castShadow receiveShadow>
        <boxGeometry args={[4.7, 0.07, 1.2]} />
        <meshStandardMaterial map={wood} color="#d8b083" roughness={0.5} metalness={0.05} />
      </mesh>
      {[
        [-3.52, -4.36],
        [1.02, -4.36],
        [-3.52, -3.34],
        [1.02, -3.34],
      ].map(([x, z]) => (
        <mesh key={`${x}-${z}`} position={[x, 0.36, z]} castShadow>
          <boxGeometry args={[0.07, 0.72, 0.07]} />
          <meshStandardMaterial color="#3a2a1d" roughness={0.65} />
        </mesh>
      ))}
      <mesh position={[-1.25, 0.39, -3.34]}>
        <boxGeometry args={[4.4, 0.03, 0.03]} />
        <meshStandardMaterial color="#2b2018" roughness={0.8} />
      </mesh>
      <mesh position={[-1.25, 0.72, -3.26]}>
        <boxGeometry args={[4.3, 0.012, 0.012]} />
        <meshStandardMaterial color="#16100b" emissive="#ff5d8f" emissiveIntensity={0.1} toneMapped={false} />
      </mesh>
    </group>
  );
}

function Monitor() {
  const screenGeo = useMemo(() => new THREE.CylinderGeometry(2.99, 2.99, 0.84, 64, 1, true, -0.36, 0.72), []);
  const shellGeo = useMemo(() => new THREE.CylinderGeometry(3.0, 3.0, 0.92, 64, 1, true, -0.38, 0.76), []);
  const glow = useRef<THREE.PointLight>(null);

  useFrame(() => {
    if (glow.current) {
      glow.current.intensity = 0.8 + dimensionState.blend * 2.4 + Math.sin(Date.now() * 0.0009) * 0.05;
    }
  });

  return (
    <group position={[-1.35, 1.44, -0.55]}>
      <mesh geometry={shellGeo}>
        <meshStandardMaterial color="#141519" roughness={0.35} metalness={0.5} side={THREE.BackSide} />
      </mesh>
      <mesh geometry={screenGeo}>
        <meshStandardMaterial
          color="#060a12"
          roughness={0.18}
          metalness={0.65}
          side={THREE.BackSide}
          emissive="#0f2236"
          emissiveIntensity={0.65}
        />
      </mesh>
      <mesh position={[0, -0.43, -2.99]}>
        <boxGeometry args={[2.1, 0.018, 0.02]} />
        <meshBasicMaterial color="#05070a" />
      </mesh>
      <mesh position={[0, 0.43, -2.99]}>
        <boxGeometry args={[2.1, 0.018, 0.02]} />
        <meshBasicMaterial color="#05070a" />
      </mesh>
      <mesh position={[0, -0.46, -2.5]} rotation={[0.1, 0, 0]}>
        <cylinderGeometry args={[0.028, 0.042, 0.3, 16]} />
        <meshStandardMaterial color="#1b1d22" roughness={0.35} metalness={0.7} />
      </mesh>
      <mesh position={[0, -0.62, -2.35]}>
        <cylinderGeometry args={[0.24, 0.26, 0.024, 32]} />
        <meshStandardMaterial color="#1b1d22" roughness={0.4} metalness={0.7} />
      </mesh>
      <pointLight ref={glow} position={[0, 0, -2.35]} color="#7fc4ff" intensity={1} distance={3.4} decay={2} />
    </group>
  );
}

function Speakers() {
  return (
    <group>
      {[-2.62, -0.1].map((x) => (
        <group key={x} position={[x, 0.99, -3.55]}>
          <mesh castShadow>
            <boxGeometry args={[0.23, 0.38, 0.26]} />
            <meshStandardMaterial color="#1c1b1a" roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.02, 0.135]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.072, 0.072, 0.012, 32]} />
            <meshStandardMaterial color="#080807" roughness={0.5} metalness={0.4} />
          </mesh>
          <mesh position={[0, -0.13, 0.135]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.032, 0.032, 0.01, 24]} />
            <meshStandardMaterial color="#080807" roughness={0.5} metalness={0.4} />
          </mesh>
          <mesh position={[0.075, 0.16, 0.136]}>
            <sphereGeometry args={[0.006, 8, 8]} />
            <meshBasicMaterial color="#8affc1" toneMapped={false} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Keyboard() {
  const keys = useMemo(() => {
    const out: { x: number; z: number }[] = [];
    for (let row = 0; row < 5; row++) {
      for (let col = 0; col < 13; col++) {
        out.push({ x: -0.54 + col * 0.086, z: -0.1 + row * 0.052 });
      }
    }
    return out;
  }, []);

  return (
    <group position={[-1.35, 0.79, -2.94]} rotation={[0, 0.02, 0]}>
      <mesh castShadow>
        <boxGeometry args={[1.2, 0.03, 0.36]} />
        <meshStandardMaterial color="#17181b" roughness={0.55} metalness={0.25} />
      </mesh>
      {keys.map((key, index) => (
        <mesh key={index} position={[key.x, 0.019, key.z]}>
          <boxGeometry args={[0.072, 0.012, 0.038]} />
          <meshStandardMaterial color={index % 17 === 0 ? "#3a2f26" : "#26272b"} roughness={0.65} />
        </mesh>
      ))}
    </group>
  );
}

function Chair() {
  return (
    <group position={[0.35, 0, -2.05]} rotation={[0, -0.35, 0]}>
      <mesh position={[0, 0.46, 0]} castShadow>
        <boxGeometry args={[0.52, 0.07, 0.48]} />
        <meshStandardMaterial color="#40342a" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.76, -0.22]} rotation={[-0.12, 0, 0]} castShadow>
        <boxGeometry args={[0.5, 0.52, 0.06]} />
        <meshStandardMaterial color="#4a3b2f" roughness={0.85} />
      </mesh>
      {[
        [-0.22, -0.2],
        [0.22, -0.2],
        [-0.22, 0.2],
        [0.22, 0.2],
      ].map(([x, z]) => (
        <mesh key={`${x}-${z}`} position={[x, 0.22, z]}>
          <boxGeometry args={[0.04, 0.44, 0.04]} />
          <meshStandardMaterial color="#2b241c" roughness={0.8} />
        </mesh>
      ))}
      <mesh position={[0, 0.03, 0]}>
        <boxGeometry args={[0.44, 0.02, 0.4]} />
        <meshStandardMaterial color="#2b241c" roughness={0.8} />
      </mesh>
    </group>
  );
}

function Plant() {
  return (
    <group position={[4.82, 0, -3.45]}>
      <mesh position={[0, 0.22, 0]} castShadow>
        <cylinderGeometry args={[0.17, 0.22, 0.44, 24]} />
        <meshStandardMaterial color="#5a4634" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.44, 0]}>
        <cylinderGeometry args={[0.18, 0.17, 0.03, 24]} />
        <meshStandardMaterial color="#3f3123" roughness={0.9} />
      </mesh>
      {[
        [0.0, 0.95, 0.0, 0.2, 0.0],
        [0.22, 0.82, 0.08, -0.5, 0.5],
        [-0.2, 0.88, -0.06, 0.6, -0.4],
        [0.1, 1.16, -0.12, -0.3, -0.2],
        [-0.12, 1.1, 0.13, 0.4, 0.55],
      ].map(([x, y, z, rx, rz], index) => (
        <mesh key={index} position={[x, y, z]} rotation={[rx, index * 0.8, rz]} castShadow>
          <sphereGeometry args={[0.3, 10, 6]} />
          <meshStandardMaterial
            color={index % 2 === 0 ? "#3f6b3f" : "#527d45"}
            roughness={0.8}
            flatShading
          />
        </mesh>
      ))}
      {[0.08, -0.06, 0.02].map((offset, index) => (
        <mesh key={index} position={[offset, 0.7 + index * 0.08, -0.02]} rotation={[0.1, 0, 0.1 * (index - 1)]}>
          <cylinderGeometry args={[0.012, 0.016, 0.4, 8]} />
          <meshStandardMaterial color="#4b6b3d" roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
}

function Cabinet() {
  return (
    <group position={[3.75, 0, -4.16]}>
      <mesh position={[0, 0.36, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.0, 0.72, 0.56]} />
        <meshStandardMaterial color="#6b4c33" roughness={0.75} />
      </mesh>
      <mesh position={[0, 0.73, 0]}>
        <boxGeometry args={[3.06, 0.03, 0.6]} />
        <meshStandardMaterial color="#8a6444" roughness={0.55} />
      </mesh>
      {[-0.72, 0, 0.72].map((x) => (
        <mesh key={x} position={[x, 0.36, 0.285]}>
          <boxGeometry args={[0.62, 0.5, 0.01]} />
          <meshStandardMaterial color="#5b4029" roughness={0.8} />
        </mesh>
      ))}
      {[-0.72, 0, 0.72].map((x) => (
        <mesh key={`k-${x}`} position={[x, 0.36, 0.3]}>
          <sphereGeometry args={[0.018, 10, 10]} />
          <meshStandardMaterial color="#c9a25e" roughness={0.3} metalness={0.9} />
        </mesh>
      ))}
    </group>
  );
}

function Shelf() {
  return (
    <group position={[5.32, 1.58, -1.4]}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.34, 0.06, 2.1]} />
        <meshStandardMaterial color="#6a4a31" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.03, 0]}>
        <boxGeometry args={[0.35, 0.008, 2.12]} />
        <meshStandardMaterial color="#8a6a48" roughness={0.5} />
      </mesh>
      {[-0.7, 0.7].map((z) => (
        <mesh key={z} position={[0.05, -0.12, z]}>
          <boxGeometry args={[0.06, 0.2, 0.05]} />
          <meshStandardMaterial color="#8b8b8b" roughness={0.5} metalness={0.7} />
        </mesh>
      ))}
      {[0.55, 0.68, 0.8].map((z, index) => (
        <mesh key={z} position={[0.06, 0.2 + index * 0.03, z]} rotation={[0, 0, 0.06 * index]}>
          <boxGeometry args={[0.14, 0.3, 0.045]} />
          <meshStandardMaterial
            color={["#7a3f36", "#2f4b5a", "#5a5334"][index]}
            roughness={0.9}
          />
        </mesh>
      ))}
      <mesh position={[0.02, 0.32, 0.4]}>
        <cylinderGeometry args={[0.05, 0.06, 0.2, 16]} />
        <meshStandardMaterial color="#d7b46a" roughness={0.25} metalness={0.9} />
      </mesh>
      <mesh position={[0.02, 0.45, 0.4]}>
        <sphereGeometry args={[0.07, 16, 16]} />
        <meshStandardMaterial color="#e0c27c" roughness={0.2} metalness={0.95} />
      </mesh>
      <Neon position={[0.14, -0.05, 0]} size={[0.012, 0.012, 2.0]} color="#22e6ff" />
    </group>
  );
}

function Frames() {
  const posters = useMemo(
    () => [
      makePosterTexture("FIELD", "#ff7a3d", 0),
      makePosterTexture("TIMBRE", "#57e0d0", 1),
    ],
    [],
  );

  return (
    <group>
      <group position={[-5.47, 1.95, -2.35]} rotation={[0, Math.PI / 2, 0]}>
        <mesh>
          <boxGeometry args={[0.78, 1.04, 0.04]} />
          <meshStandardMaterial color="#2c2118" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0, 0.026]}>
          <planeGeometry args={[0.68, 0.94]} />
          <meshStandardMaterial map={posters[0]} roughness={0.85} />
        </mesh>
      </group>
      <group position={[-5.47, 1.85, 0.55]} rotation={[0, Math.PI / 2, 0]}>
        <mesh>
          <boxGeometry args={[0.62, 0.82, 0.04]} />
          <meshStandardMaterial color="#2c2118" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0, 0.026]}>
          <planeGeometry args={[0.54, 0.74]} />
          <meshStandardMaterial map={posters[1]} roughness={0.85} />
        </mesh>
      </group>
    </group>
  );
}

function Lamps() {
  const lights = useRef<(THREE.PointLight | null)[]>([]);

  useFrame(() => {
    lights.current.forEach((light) => {
      if (!light) return;
      const target = 0.15 + dimensionState.blend * 2.2;
      light.intensity += (target - light.intensity) * 0.06;
    });
  });

  return (
    <group>
      {[
        [-0.9, 0.3],
        [2.9, -2.0],
      ].map(([x, z], index) => (
        <group key={index} position={[x, 0, z]}>
          <mesh position={[0, 3.26, 0]}>
            <cylinderGeometry args={[0.004, 0.004, 0.7, 6]} />
            <meshStandardMaterial color="#2a2620" />
          </mesh>
          <mesh position={[0, 2.9, 0]}>
            <coneGeometry args={[0.16, 0.18, 24, 1, true]} />
            <meshStandardMaterial
              color="#e8dcc4"
              emissive="#ffd29a"
              emissiveIntensity={0.35}
              side={THREE.DoubleSide}
              roughness={0.6}
            />
          </mesh>
          <mesh position={[0, 2.83, 0]}>
            <sphereGeometry args={[0.045, 12, 12]} />
            <meshBasicMaterial color="#fff0d2" toneMapped={false} />
          </mesh>
          <pointLight
            ref={(node) => {
              lights.current[index] = node;
            }}
            position={[0, 2.78, 0]}
            color="#ffcf96"
            intensity={0.15}
            distance={4.5}
            decay={2}
          />
        </group>
      ))}
    </group>
  );
}

function Hoop() {
  return (
    <group position={[-5.4, 2.2, -2.55]}>
      <mesh rotation={[0, Math.PI / 2, 0]}>
        <boxGeometry args={[0.9, 0.62, 0.04]} />
        <meshStandardMaterial color="#d8cfbd" roughness={0.8} />
      </mesh>
      <mesh position={[0.2, -0.14, 0]} rotation={[0, 0, Math.PI / 2]}>
        <torusGeometry args={[0.21, 0.012, 8, 32]} />
        <meshStandardMaterial color="#ff6b35" roughness={0.5} metalness={0.3} />
      </mesh>
      <mesh position={[0.2, -0.24, 0]} rotation={[0, 0, Math.PI / 2]}>
        <torusGeometry args={[0.18, 0.002, 4, 24]} />
        <meshBasicMaterial color="#ded4c4" transparent opacity={0.35} />
      </mesh>
      <mesh position={[0.19, -0.03, 0]}>
        <boxGeometry args={[0.16, 0.18, 0.012]} />
        <meshBasicMaterial color="#f2ead9" />
      </mesh>
    </group>
  );
}

export default function EnvironmentWorld() {
  const floor = useMemo(() => makeFloorTexture(), []);
  const wall = useMemo(() => makeWallTexture(), []);
  const rug = useMemo(() => makeRugTexture(), []);
  const dust = useRef<THREE.Points>(null);

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[11, 9]} />
        <meshStandardMaterial map={floor} roughness={0.72} metalness={0.03} />
      </mesh>

      <mesh position={[0, 3.3, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[11, 9]} />
        <meshStandardMaterial color="#e3d6c0" roughness={1} />
      </mesh>

      <mesh position={[-1.65, 1.65, -4.5]} receiveShadow>
        <planeGeometry args={[7.7, 3.3]} />
        <meshStandardMaterial map={wall} roughness={1} />
      </mesh>
      <mesh position={[5.35, 1.65, -4.5]} receiveShadow>
        <planeGeometry args={[0.3, 3.3]} />
        <meshStandardMaterial map={wall} roughness={1} />
      </mesh>
      <mesh position={[3.7, 0.525, -4.5]} receiveShadow>
        <planeGeometry args={[3.0, 1.05]} />
        <meshStandardMaterial map={wall} roughness={1} />
      </mesh>
      <mesh position={[3.7, 3.125, -4.5]} receiveShadow>
        <planeGeometry args={[3.0, 0.35]} />
        <meshStandardMaterial map={wall} roughness={1} />
      </mesh>

      <mesh position={[-5.5, 1.65, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[9, 3.3]} />
        <meshStandardMaterial map={wall} roughness={1} />
      </mesh>
      <mesh position={[5.5, 1.65, 0]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[9, 3.3]} />
        <meshStandardMaterial map={wall} roughness={1} />
      </mesh>

      <mesh position={[0, 0.06, -4.47]} receiveShadow>
        <boxGeometry args={[11, 0.12, 0.04]} />
        <meshStandardMaterial color="#c6b39a" roughness={0.9} />
      </mesh>
      <mesh position={[-5.47, 0.06, 0]}>
        <boxGeometry args={[0.04, 0.12, 9]} />
        <meshStandardMaterial color="#c6b39a" roughness={0.9} />
      </mesh>
      <mesh position={[5.47, 0.06, 0]}>
        <boxGeometry args={[0.04, 0.12, 9]} />
        <meshStandardMaterial color="#c6b39a" roughness={0.9} />
      </mesh>

      <mesh position={[0.2, 0.012, 0.35]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[3.9, 2.7]} />
        <meshStandardMaterial map={rug} roughness={0.95} />
      </mesh>

      <Window />
      <Desk />
      <Monitor />
      <Speakers />
      <Keyboard />
      <Chair />
      <Plant />
      <Cabinet />
      <Shelf />
      <Frames />
      <Lamps />
      <Hoop />

      <Neon position={[3.7, 1.03, -4.34]} size={[2.9, 0.014, 0.014]} color="#ff3d81" />
      <Neon position={[-5.46, 2.62, 0.0]} size={[0.014, 0.014, 6.4]} color="#22e6ff" />
      <Neon position={[3.75, 0.748, -3.96]} size={[2.8, 0.01, 0.01]} color="#ffb347" />

      <Sparkles
        ref={dust}
        count={130}
        scale={[9, 2.6, 7]}
        position={[0, 1.5, -0.5]}
        size={1.6}
        speed={0.25}
        opacity={0.42}
        color="#e8d6b8"
        noise={0.6}
      />
    </group>
  );
}
