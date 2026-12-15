"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Center, Html, Text3D } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import gsap from "gsap";
import { aboutPages, skills, type Skill } from "@/lib/content";
import { dimensionState } from "@/lib/palette";
import { hologramFragment, hologramVertex } from "@/lib/shaders";
import { makePageTexture } from "@/lib/textures";
import { sfx } from "@/lib/sfx";
import { useExperienceStore, type CameraFocus } from "@/store/useExperienceStore";
import MonitorOS from "@/components/ui/MonitorOS";
import TerminalScreen from "@/components/ui/TerminalScreen";

const BOLD = "/fonts/helvetiker_bold.typeface.json";
const REGULAR = "/fonts/helvetiker_regular.typeface.json";
const SPREADS = Math.floor(aboutPages.length / 2);

function useFocus() {
  const focus = useExperienceStore((state) => state.cameraFocus);
  const setFocus = useExperienceStore((state) => state.setCameraFocus);
  const go = useCallback(
    (next: CameraFocus) => {
      if (useExperienceStore.getState().cameraFocus === next) return;
      sfx.select();
      setFocus(next);
    },
    [setFocus],
  );
  return { focus, go };
}

function downloadCv(event?: { stopPropagation: () => void }) {
  event?.stopPropagation();
  sfx.click();
  const anchor = document.createElement("a");
  anchor.href = "/cv.txt";
  anchor.download = "Narin-Vongthong-CV.txt";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
}

function MonitorScreen() {
  const { go } = useFocus();

  return (
    <group>
      <Html
        transform
        position={[-1.35, 1.44, -3.32]}
        scale={0.0021}
        zIndexRange={[12, 0]}
        occlude={false}
      >
        <MonitorOS />
      </Html>
      <mesh position={[-1.35, 1.44, -3.37]} onClick={() => go("monitor")}>
        <planeGeometry args={[2.28, 1.0]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      <Text3D
        font={REGULAR}
        size={0.026}
        height={0.004}
        letterSpacing={0.1}
        position={[-2.78, 0.92, -2.7]}
        rotation={[0, 0.55, 0]}
      >
        WORK / 4 CASE STUDIES
        <meshBasicMaterial color="#d9c6a9" transparent opacity={0.5} />
      </Text3D>
    </group>
  );
}

function Book() {
  const { focus, go } = useFocus();
  const [spread, setSpread] = useState(0);
  const [flipTexture, setFlipTexture] = useState<THREE.Texture | null>(null);
  const [reachedEnd, setReachedEnd] = useState(false);
  const turning = useRef(false);
  const flipPivot = useRef<THREE.Group>(null);
  const flipState = useRef({ angle: 0, bend: 0, visible: false });
  const bend = useRef({ value: 0 });

  const leftPage = aboutPages[spread * 2];
  const rightPage = aboutPages[spread * 2 + 1];

  const leftTexture = useMemo(() => makePageTexture(leftPage, spread * 2 + 1), [leftPage, spread]);
  const rightTexture = useMemo(() => makePageTexture(rightPage, spread * 2 + 2), [rightPage, spread]);

  useEffect(
    () => () => {
      leftTexture.dispose();
      rightTexture.dispose();
    },
    [leftTexture, rightTexture],
  );

  const flipMaterial = useMemo(() => {
    const material = new THREE.MeshStandardMaterial({
      color: "#f6ecd9",
      roughness: 0.92,
      metalness: 0,
      side: THREE.DoubleSide,
    });
    material.onBeforeCompile = (shader) => {
      shader.uniforms.uBend = bend.current;
      shader.vertexShader = `uniform float uBend;\n${shader.vertexShader}`.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\ntransformed.z += sin(uv.x * 3.14159265) * uBend * 0.16;",
      );
    };
    material.customProgramCacheKey = () => "page-bend";
    return material;
  }, []);

  useEffect(() => {
    if (!flipTexture) return;
    flipMaterial.map = flipTexture;
    flipMaterial.needsUpdate = true;
  }, [flipTexture, flipMaterial]);

  useFrame(() => {
    if (flipPivot.current) {
      flipPivot.current.rotation.z = flipState.current.angle;
      flipPivot.current.visible = flipState.current.visible;
    }
    bend.current.value = flipState.current.bend;
  });

  const turn = (event?: { stopPropagation: () => void }) => {
    event?.stopPropagation();
    if (focus !== "book") {
      go("book");
      return;
    }
    if (turning.current) return;
    if (spread >= SPREADS - 1) {
      setReachedEnd(true);
      window.setTimeout(() => setReachedEnd(false), 2000);
      return;
    }

    const next = spread + 1;
    turning.current = true;
    sfx.page();

    const texture = makePageTexture(aboutPages[next * 2], next * 2 + 1);
    if (flipTexture) flipTexture.dispose();
    setFlipTexture(texture);

    flipState.current.visible = true;
    flipState.current.angle = 0;
    flipState.current.bend = 0;

    gsap
      .timeline({
        onComplete: () => {
          flipState.current.visible = false;
          flipState.current.angle = 0;
          flipState.current.bend = 0;
          setFlipTexture(null);
          setSpread(next);
          turning.current = false;
        },
      })
      .to(flipState.current, { bend: 0.42, duration: 0.22, ease: "power1.out" })
      .to(flipState.current, { angle: -Math.PI, duration: 0.95, ease: "power2.inOut" }, 0)
      .to(flipState.current, { bend: 0, duration: 0.3, ease: "power2.out" }, 0.85);
  };

  return (
    <group position={[0.35, 0.795, -2.95]} rotation={[0, 0.12, 0]}>
      <mesh position={[0, 0.005, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.7, 0.03, 0.5]} />
        <meshStandardMaterial color="#6d372a" roughness={0.68} />
      </mesh>
      <mesh position={[-0.166, 0.04, 0]} castShadow>
        <boxGeometry args={[0.32, 0.035, 0.45]} />
        <meshStandardMaterial color="#e6d9c0" roughness={0.95} />
      </mesh>
      <mesh position={[0.166, 0.04, 0]} castShadow>
        <boxGeometry args={[0.32, 0.035, 0.45]} />
        <meshStandardMaterial color="#e6d9c0" roughness={0.95} />
      </mesh>

      <mesh
        position={[-0.166, 0.057, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        onClick={() => go("book")}
      >
        <planeGeometry args={[0.3, 0.42]} />
        <meshStandardMaterial map={leftTexture} roughness={0.94} />
      </mesh>
      <mesh position={[0.166, 0.057, 0]} rotation={[-Math.PI / 2, 0, 0]} onClick={turn}>
        <planeGeometry args={[0.3, 0.42]} />
        <meshStandardMaterial map={rightTexture} roughness={0.94} />
      </mesh>

      <mesh position={[0, 0.045, 0]}>
        <boxGeometry args={[0.024, 0.055, 0.47]} />
        <meshStandardMaterial color="#4c2a20" roughness={0.8} />
      </mesh>

      <group ref={flipPivot} position={[0, 0.062, 0]} visible={false}>
        <mesh
          position={[0.152, 0, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          material={flipMaterial}
          onClick={turn}
        >
          <planeGeometry args={[0.304, 0.422, 24, 1]} />
        </mesh>
      </group>

      <group position={[0.28, 0.061, 0.18]} onClick={downloadCv}>
        <mesh rotation={[-0.05, 0, 0]}>
          <boxGeometry args={[0.055, 0.0035, 0.24]} />
          <meshStandardMaterial color="#b8382a" roughness={0.7} />
        </mesh>
        <Center position={[0, 0.004, 0.02]} rotation={[-Math.PI / 2, 0, 0]}>
          <Text3D font={BOLD} size={0.032} height={0.002} bevelEnabled={false}>
            CV
            <meshStandardMaterial color="#ffe5c4" roughness={0.6} />
          </Text3D>
        </Center>
      </group>

      {reachedEnd ? (
        <Center position={[0, 0.12, 0.05]} rotation={[-Math.PI / 2, 0, 0]}>
          <Text3D font={REGULAR} size={0.028} height={0.002}>
            THAT'S THE BOOK — GRAB THE CV RIBBON
            <meshBasicMaterial color="#f0dcc0" transparent opacity={0.8} />
          </Text3D>
        </Center>
      ) : null}
    </group>
  );
}

function SkillShape({ shape }: { shape: Skill["shape"] }) {
  if (shape === "ico") return <icosahedronGeometry args={[0.072, 0]} />;
  if (shape === "torus") return <torusGeometry args={[0.062, 0.021, 12, 36]} />;
  if (shape === "tetra") return <tetrahedronGeometry args={[0.084, 0]} />;
  if (shape === "octa") return <octahedronGeometry args={[0.078, 0]} />;
  return <torusKnotGeometry args={[0.05, 0.016, 72, 10]} />;
}

function SkillNode({ skill, index }: { skill: Skill; index: number }) {
  const group = useRef<THREE.Group>(null);
  const icon = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const setHoveredSkill = useExperienceStore((state) => state.setHoveredSkill);
  const { go } = useFocus();
  const baseX = 4.95;
  const baseY = 1.96 + (index % 2) * 0.05;
  const baseZ = -1.98 + index * 0.29;

  useFrame((state, delta) => {
    const time = state.clock.elapsedTime;
    if (group.current) {
      group.current.position.y = baseY + Math.sin(time * 0.9 + index * 1.4) * 0.012;
    }
    if (icon.current) {
      icon.current.rotation.y += delta * 0.5;
      icon.current.rotation.x = Math.sin(time * 0.5 + index) * 0.25;
      const target = hovered ? 1.28 : 1;
      icon.current.scale.lerp(new THREE.Vector3(target, target, target), 0.14);
    }
  });

  const barWidth = 0.2 * (skill.level / 100);

  return (
    <group
      ref={group}
      position={[baseX, baseY, baseZ]}
      onPointerOver={(event) => {
        event.stopPropagation();
        setHovered(true);
        setHoveredSkill(skill.id);
        sfx.hover();
      }}
      onPointerOut={() => {
        setHovered(false);
        setHoveredSkill(null);
      }}
      onClick={(event) => {
        event.stopPropagation();
        go("skills");
      }}
    >
      <group ref={icon}>
        <mesh castShadow>
          <SkillShape shape={skill.shape} />
          <meshStandardMaterial
            color={skill.color}
            emissive={skill.color}
            emissiveIntensity={hovered ? 1.5 : 0.42}
            roughness={0.22}
            metalness={0.55}
          />
        </mesh>
      </group>

      <mesh position={[-0.012, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <torusGeometry args={[0.108, 0.0016, 4, 48]} />
        <meshBasicMaterial color={skill.color} transparent opacity={hovered ? 0.9 : 0.22} />
      </mesh>

      <Center position={[-0.02, -0.15, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <Text3D font={BOLD} size={0.025} height={0.003} letterSpacing={0.04}>
          {skill.name.toUpperCase()}
          <meshStandardMaterial
            color={hovered ? "#fff3df" : "#cdbb9f"}
            emissive={skill.color}
            emissiveIntensity={hovered ? 0.6 : 0.05}
            roughness={0.6}
          />
        </Text3D>
      </Center>

      <mesh position={[-0.024, -0.205, -0.1 + barWidth / 2]}>
        <boxGeometry args={[0.004, 0.005, barWidth]} />
        <meshBasicMaterial color={skill.color} />
      </mesh>
      <mesh position={[-0.026, -0.205, 0]}>
        <boxGeometry args={[0.003, 0.005, 0.2]} />
        <meshBasicMaterial color="#8a7862" transparent opacity={0.35} />
      </mesh>

      <Center position={[-0.02, -0.25, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <Text3D font={REGULAR} size={0.016} height={0.002} letterSpacing={0.08}>
          {`${skill.level} / ${skill.years}`}
          <meshBasicMaterial color="#9c8a72" transparent opacity={hovered ? 0.9 : 0.45} />
        </Text3D>
      </Center>
    </group>
  );
}

function HologramBase() {
  const material = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uActive: { value: 0.4 },
      uBlend: { value: 0 },
      uColor: { value: new THREE.Color("#35e8ff") },
      uAlt: { value: new THREE.Color("#ff4d9d") },
    }),
    [],
  );

  useFrame((state) => {
    const m = material.current;
    if (!m) return;
    const store = useExperienceStore.getState();
    const target = store.hoveredSkill ? 1 : store.cameraFocus === "skills" ? 0.75 : 0.35;
    m.uniforms.uTime.value = state.clock.elapsedTime;
    m.uniforms.uActive.value += (target - m.uniforms.uActive.value) * 0.07;
    m.uniforms.uBlend.value = dimensionState.blend;
  });

  return (
    <group>
      <mesh position={[5.1, 1.99, -1.4]}>
        <cylinderGeometry args={[0.6, 0.66, 0.9, 40, 1, true]} />
        <shaderMaterial
          ref={material}
          vertexShader={hologramVertex}
          fragmentShader={hologramFragment}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <mesh position={[5.06, 1.625, -1.4]}>
        <boxGeometry args={[0.19, 0.014, 1.34]} />
        <meshStandardMaterial
          color="#0d1116"
          emissive="#35e8ff"
          emissiveIntensity={0.9}
          roughness={0.3}
          metalness={0.5}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

function SkillsHub() {
  return (
    <group>
      <HologramBase />
      {skills.map((skill, index) => (
        <SkillNode key={skill.id} skill={skill} index={index} />
      ))}
      <Center position={[5.44, 2.66, -1.4]} rotation={[0, -Math.PI / 2, 0]}>
        <Text3D font={BOLD} size={0.09} height={0.01} letterSpacing={0.14}>
          TOOLKIT
          <meshStandardMaterial color="#efe0c6" roughness={0.5} metalness={0.25} />
        </Text3D>
      </Center>
      <Center position={[5.47, 2.49, -1.4]} rotation={[0, -Math.PI / 2, 0]}>
        <Text3D font={REGULAR} size={0.026} height={0.003} letterSpacing={0.12}>
          FIVE INSTRUMENTS / HOVER TO READ
          <meshBasicMaterial color="#bfa98b" transparent opacity={0.55} />
        </Text3D>
      </Center>
    </group>
  );
}

function Terminal() {
  const { go } = useFocus();
  const capsule = useRef<THREE.Group>(null);

  const transmit = () => {
    const node = capsule.current;
    if (!node) return;
    node.visible = true;
    node.position.set(-4.55, 1.35, 0.3);
    node.scale.setScalar(1);
    gsap
      .timeline({
        onComplete: () => {
          node.visible = false;
        },
      })
      .to(node.position, { x: -3.9, y: 1.95, z: 0.7, duration: 0.7, ease: "power2.out" })
      .to(node.position, { x: -0.4, y: 2.5, z: -1.0, duration: 1.15, ease: "power1.inOut" })
      .to(node.position, { x: 3.7, y: 2.02, z: -4.28, duration: 0.9, ease: "power2.in" })
      .to(node.scale, { x: 0.001, y: 0.001, z: 0.001, duration: 0.25 }, "-=0.15");
  };

  return (
    <group>
      <group position={[-4.67, 0, 0.3]}>
        <mesh position={[0, 0.6, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.5, 0.06, 2.1]} />
          <meshStandardMaterial color="#7c5836" roughness={0.62} />
        </mesh>
        {[
          [-0.66, -0.95],
          [0.66, -0.95],
          [-0.66, 0.95],
          [0.66, 0.95],
        ].map(([x, z]) => (
          <mesh key={`${x}-${z}`} position={[x, 0.29, z]} castShadow>
            <boxGeometry args={[0.07, 0.58, 0.07]} />
            <meshStandardMaterial color="#4a3320" roughness={0.7} />
          </mesh>
        ))}
      </group>

      <group
        position={[-4.65, 0.63, 0.2]}
        rotation={[0, 1.0, 0]}
        onClick={() => go("contact")}
      >
        <mesh position={[0, 0.05, 0]} castShadow>
          <boxGeometry args={[1.58, 0.1, 0.74]} />
          <meshStandardMaterial color="#1d2320" roughness={0.6} metalness={0.3} />
        </mesh>
        <mesh position={[0, 0.42, 0]} castShadow>
          <boxGeometry args={[1.5, 0.74, 0.56]} />
          <meshStandardMaterial color="#252c27" roughness={0.55} metalness={0.35} />
        </mesh>
        <mesh position={[0, 0.47, 0.283]}>
          <boxGeometry args={[1.36, 0.66, 0.025]} />
          <meshStandardMaterial color="#0a0f0d" roughness={0.35} metalness={0.55} />
        </mesh>
        <mesh position={[0, 0.47, 0.298]}>
          <planeGeometry args={[1.31, 0.615]} />
          <meshBasicMaterial color="#020d0a" />
        </mesh>

        <Html
          transform
          position={[0, 0.47, 0.301]}
          scale={0.00113}
          zIndexRange={[12, 0]}
          occlude={false}
        >
          <TerminalScreen onTransmit={transmit} />
        </Html>

        <group position={[0, 0.13, 0.4]} rotation={[-0.1, 0, 0]}>
          <mesh>
            <boxGeometry args={[1.3, 0.035, 0.32]} />
            <meshStandardMaterial color="#171c19" roughness={0.7} />
          </mesh>
          {[0, 1, 2].map((row) =>
            Array.from({ length: 10 }).map((_, column) => (
              <mesh key={`${row}-${column}`} position={[-0.58 + column * 0.129, 0.024, -0.1 + row * 0.1]}>
                <boxGeometry args={[0.095, 0.012, 0.075]} />
                <meshStandardMaterial color="#2b332e" roughness={0.55} />
              </mesh>
            )),
          )}
          <mesh position={[0.42, 0.026, 0.02]}>
            <boxGeometry args={[0.12, 0.014, 0.07]} />
            <meshStandardMaterial
              color="#0f1311"
              emissive="#4dffb1"
              emissiveIntensity={0.55}
              toneMapped={false}
            />
          </mesh>
        </group>

        <mesh position={[0.64, 0.12, 0.29]}>
          <sphereGeometry args={[0.014, 10, 10]} />
          <meshBasicMaterial color="#57ffb9" toneMapped={false} />
        </mesh>
      </group>

      <group ref={capsule} visible={false}>
        <mesh>
          <sphereGeometry args={[0.035, 14, 14]} />
          <meshBasicMaterial color="#7dffc4" toneMapped={false} />
        </mesh>
        <pointLight color="#7dffc4" intensity={1.2} distance={1.4} decay={2} />
      </group>
    </group>
  );
}

export default function DiegeticScreens() {
  return (
    <group>
      <MonitorScreen />
      <Book />
      <SkillsHub />
      <Terminal />
    </group>
  );
}
