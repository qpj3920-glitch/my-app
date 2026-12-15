"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { BallCollider, CuboidCollider, Physics, RigidBody, useRopeJoint } from "@react-three/rapier";
import type { RapierRigidBody } from "@react-three/rapier";
import * as THREE from "three";
import { sfx } from "@/lib/sfx";

function useImpulseDrag(body: React.RefObject<RapierRigidBody>, strength = 0.006) {
  const camera = useThree((state) => state.camera);
  const active = useRef(false);

  return useMemo(
    () => ({
      onPointerDown: (event: ThreeEvent<PointerEvent>) => {
        event.stopPropagation();
        active.current = true;
        (event.target as unknown as { setPointerCapture?: (id: number) => void }).setPointerCapture?.(
          event.pointerId,
        );
        sfx.click();
      },
      onPointerMove: (event: ThreeEvent<PointerEvent>) => {
        if (!active.current || !body.current) return;
        const movementX = THREE.MathUtils.clamp(event.nativeEvent.movementX, -60, 60);
        const movementY = THREE.MathUtils.clamp(event.nativeEvent.movementY, -60, 60);
        const right = new THREE.Vector3(1, 0, 0)
          .applyQuaternion(camera.quaternion)
          .multiplyScalar(movementX * strength);
        const up = new THREE.Vector3(0, 1, 0)
          .applyQuaternion(camera.quaternion)
          .multiplyScalar(-movementY * strength);
        body.current.applyImpulse(
          { x: right.x + up.x, y: right.y + up.y, z: right.z + up.z },
          true,
        );
      },
      onPointerUp: () => {
        active.current = false;
      },
      onPointerOut: () => {
        active.current = false;
      },
    }),
    [body, camera, strength],
  );
}

function Mug() {
  const body = useRef<RapierRigidBody>(null);
  const drag = useImpulseDrag(body, 0.014);

  return (
    <RigidBody
      ref={body}
      position={[-0.62, 0.9, -2.99]}
      colliders="hull"
      mass={0.25}
      restitution={0.12}
      friction={0.7}
      linearDamping={0.25}
      angularDamping={0.5}
    >
      <group {...drag}>
        <mesh castShadow>
          <cylinderGeometry args={[0.046, 0.04, 0.095, 24]} />
          <meshStandardMaterial color="#ebe2d1" roughness={0.32} metalness={0.02} />
        </mesh>
        <mesh position={[0, 0.032, 0]}>
          <cylinderGeometry args={[0.039, 0.039, 0.006, 24]} />
          <meshStandardMaterial color="#3c2719" roughness={0.45} />
        </mesh>
        <mesh position={[0.058, 0.002, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.027, 0.0075, 8, 24, Math.PI]} />
          <meshStandardMaterial color="#e6dccb" roughness={0.35} />
        </mesh>
        <mesh position={[-0.014, 0.03, 0.035]} rotation={[0.4, 0.6, 0]}>
          <boxGeometry args={[0.03, 0.001, 0.02]} />
          <meshStandardMaterial color="#9aa8b0" roughness={0.3} metalness={0.4} />
        </mesh>
      </group>
    </RigidBody>
  );
}

function BookStack() {
  const body = useRef<RapierRigidBody>(null);
  const drag = useImpulseDrag(body, 0.02);

  return (
    <RigidBody ref={body} position={[0.88, 0.83, -3.55]} mass={0.7} friction={0.8} colliders="cuboid">
      <group {...drag}>
        <mesh castShadow>
          <boxGeometry args={[0.26, 0.032, 0.19]} />
          <meshStandardMaterial color="#b7a98f" roughness={0.9} />
        </mesh>
        <mesh position={[0.012, 0.036, 0]} rotation={[0, 0.18, 0]} castShadow>
          <boxGeometry args={[0.24, 0.026, 0.18]} />
          <meshStandardMaterial color="#4c6b72" roughness={0.9} />
        </mesh>
        <mesh position={[-0.01, 0.065, 0.004]} rotation={[0, -0.12, 0]} castShadow>
          <boxGeometry args={[0.22, 0.022, 0.17]} />
          <meshStandardMaterial color="#8c5a4a" roughness={0.9} />
        </mesh>
      </group>
    </RigidBody>
  );
}

function Basketball() {
  const body = useRef<RapierRigidBody>(null);
  const drag = useImpulseDrag(body, 0.024);

  return (
    <RigidBody
      ref={body}
      position={[-4.35, 0.16, -1.3]}
      colliders={false}
      mass={0.6}
      restitution={0.8}
      friction={0.55}
      linearDamping={0.08}
      angularDamping={0.2}
    >
      <BallCollider args={[0.13]} />
      <group {...drag}>
        <mesh castShadow>
          <sphereGeometry args={[0.13, 28, 20]} />
          <meshStandardMaterial color="#c8662c" roughness={0.78} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.129, 0.0035, 4, 40]} />
          <meshStandardMaterial color="#2a1a10" roughness={0.8} />
        </mesh>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[0.129, 0.0035, 4, 40]} />
          <meshStandardMaterial color="#2a1a10" roughness={0.8} />
        </mesh>
      </group>
    </RigidBody>
  );
}

function Pendulum({ x }: { x: number }) {
  const anchor = useRef<RapierRigidBody>(null);
  const ball = useRef<RapierRigidBody>(null);
  const drag = useImpulseDrag(ball, 0.005);
  useRopeJoint(anchor, ball, [[0, 0, 0], [0, 0.045, 0], 0.405]);

  const thread = useMemo(() => {
    const geometry = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(x, 1.45, -3.9),
      new THREE.Vector3(x, 1.0, -3.9),
    ]);
    const material = new THREE.LineBasicMaterial({
      color: "#d9c9ad",
      transparent: true,
      opacity: 0.45,
    });
    return new THREE.Line(geometry, material);
  }, [x]);

  useFrame(() => {
    const translation = ball.current?.translation();
    if (!translation) return;
    const positions = thread.geometry.attributes.position as THREE.BufferAttribute;
    positions.setXYZ(0, x, 1.45, -3.9);
    positions.setXYZ(1, translation.x, translation.y + 0.045, translation.z);
    positions.needsUpdate = true;
  });

  return (
    <group>
      <RigidBody ref={anchor} type="fixed" colliders={false} position={[x, 1.45, -3.9]} />
      <RigidBody
        ref={ball}
        position={[x, 1.0, -3.9]}
        colliders={false}
        mass={0.07}
        restitution={0.96}
        friction={0.03}
        linearDamping={0.04}
        angularDamping={0.4}
      >
        <BallCollider args={[0.045]} />
        <group {...drag}>
          <mesh castShadow>
            <sphereGeometry args={[0.045, 20, 16]} />
            <meshStandardMaterial color="#cfd4da" roughness={0.18} metalness={0.95} />
          </mesh>
        </group>
      </RigidBody>
      <primitive object={thread} />
    </group>
  );
}

function Cradle() {
  return (
    <group>
      <mesh position={[3.75, 0.76, -3.9]} castShadow>
        <boxGeometry args={[1.0, 0.04, 0.5]} />
        <meshStandardMaterial color="#3c2b1d" roughness={0.6} />
      </mesh>
      {[3.25, 4.25].map((x) => (
        <mesh key={x} position={[x, 1.1, -3.9]} castShadow>
          <boxGeometry args={[0.05, 0.78, 0.05]} />
          <meshStandardMaterial color="#3c2b1d" roughness={0.6} />
        </mesh>
      ))}
      <mesh position={[3.75, 1.47, -3.9]} castShadow>
        <boxGeometry args={[1.1, 0.045, 0.06]} />
        <meshStandardMaterial color="#3c2b1d" roughness={0.6} />
      </mesh>
      {[3.564, 3.657, 3.75, 3.843, 3.936].map((x) => (
        <Pendulum key={x} x={x} />
      ))}
    </group>
  );
}

function HoopColliders() {
  const segments = useMemo(
    () =>
      Array.from({ length: 8 }).map((_, index) => {
        const angle = (index / 8) * Math.PI * 2;
        return {
          x: -5.19 + Math.cos(angle) * 0.21,
          z: -2.55 + Math.sin(angle) * 0.21,
          angle,
        };
      }),
    [],
  );

  return (
    <group>
      <RigidBody type="fixed" colliders={false} position={[-5.4, 2.2, -2.55]}>
        <CuboidCollider args={[0.025, 0.31, 0.45]} />
      </RigidBody>
      {segments.map((segment) => (
        <RigidBody
          key={`${segment.x}-${segment.z}`}
          type="fixed"
          colliders={false}
          position={[segment.x, 2.06, segment.z]}
          rotation={[0, -segment.angle, 0]}
        >
          <CuboidCollider args={[0.084, 0.01, 0.012]} />
        </RigidBody>
      ))}
    </group>
  );
}

export default function PhysicsPlayground() {
  return (
    <Physics gravity={[0, -9.81, 0]}>
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[5.5, 0.05, 4.5]} position={[0, -0.05, 0]} />
        <CuboidCollider args={[5.5, 1.65, 0.05]} position={[0, 1.65, -4.5]} />
        <CuboidCollider args={[0.05, 1.65, 4.5]} position={[-5.5, 1.65, 0]} />
        <CuboidCollider args={[0.05, 1.65, 4.5]} position={[5.5, 1.65, 0]} />
        <CuboidCollider args={[5.5, 1.65, 0.05]} position={[0, 1.65, 4.55]} />
        <CuboidCollider args={[2.35, 0.04, 0.6]} position={[-1.25, 0.755, -3.85]} />
        <CuboidCollider args={[0.75, 0.03, 1.05]} position={[-4.67, 0.6, 0.3]} />
        <CuboidCollider args={[1.5, 0.36, 0.28]} position={[3.75, 0.36, -4.16]} />
      </RigidBody>

      <Mug />
      <BookStack />
      <Basketball />
      <Cradle />
      <HoopColliders />
    </Physics>
  );
}
