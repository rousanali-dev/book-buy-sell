"use client";

import React, { useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Float, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { playOwlHoot, playSoftChime } from "@/lib/audio";

export interface World3DProps {
  scrollProgressRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
  soundEnabled: boolean;
  onBookSelect?: (bookId: string) => void;
}

const PALETTE = {
  indigo: "#2B2A6B",
  indigoLight: "#464493",
  indigoDark: "#212054",
  sky: "#6EC6FF",
  skySoft: "#A9DEFF",
  gold: "#FFC857",
  goldWarm: "#FFD87A",
  coral: "#FF7A6B",
  coralSoft: "#FFA094",
  cream: "#FFF9EF",
  creamWarm: "#F4E8D4",
  soil: "#A67C5B",
  soilDark: "#825E43",
  moss: "#78B898",
  mossDark: "#58997A",
  wood: "#9D6C47",
  terracotta: "#DF846D",
};

function createStarShape(outer = 0.24, inner = 0.1, points = 5): THREE.Shape {
  const shape = new THREE.Shape();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const angle = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

function SkyDome({ scrollProgressRef }: { scrollProgressRef: React.MutableRefObject<number> }) {
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({
      uProgress: { value: 0 },
      uTopA: { value: new THREE.Color("#2B2A6B") },
      uMidA: { value: new THREE.Color("#6EC6FF") },
      uBotA: { value: new THREE.Color("#D7EEFF") },
      uTopB: { value: new THREE.Color("#326FAF") },
      uMidB: { value: new THREE.Color("#79CCFF") },
      uBotB: { value: new THREE.Color("#EAF6FF") },
    }),
    [],
  );

  useFrame(() => {
    if (!matRef.current) return;
    matRef.current.uniforms.uProgress.value = THREE.MathUtils.lerp(
      matRef.current.uniforms.uProgress.value,
      scrollProgressRef.current,
      0.06,
    );
  });

  return (
    <mesh scale={[80, 80, 80]}>
      <sphereGeometry args={[1, 32, 24]} />
      <shaderMaterial
        ref={matRef}
        side={THREE.BackSide}
        depthWrite={false}
        uniforms={uniforms}
        vertexShader={`
          varying vec3 vWorldPosition;
          void main() {
            vec4 worldPosition = modelMatrix * vec4(position, 1.0);
            vWorldPosition = worldPosition.xyz;
            gl_Position = projectionMatrix * viewMatrix * worldPosition;
          }
        `}
        fragmentShader={`
          uniform float uProgress;
          uniform vec3 uTopA;
          uniform vec3 uMidA;
          uniform vec3 uBotA;
          uniform vec3 uTopB;
          uniform vec3 uMidB;
          uniform vec3 uBotB;
          varying vec3 vWorldPosition;
          void main() {
            float h = clamp((normalize(vWorldPosition).y + 0.25) / 1.15, 0.0, 1.0);
            vec3 topC = mix(uTopA, uTopB, uProgress);
            vec3 midC = mix(uMidA, uMidB, uProgress);
            vec3 botC = mix(uBotA, uBotB, uProgress);
            vec3 col = h < 0.45
              ? mix(botC, midC, smoothstep(0.0, 0.45, h))
              : mix(midC, topC, smoothstep(0.45, 1.0, h));
            gl_FragColor = vec4(col, 1.0);
          }
        `}
      />
    </mesh>
  );
}

function ClayCloud({
  position,
  scale = 1,
  speed = 0.25,
  drift = 0.4,
  reducedMotion,
}: {
  position: [number, number, number];
  scale?: number;
  speed?: number;
  drift?: number;
  reducedMotion: boolean;
}) {
  const ref = useRef<THREE.Group>(null);
  const phase = useMemo(() => position[0] * 0.7 + position[2] * 0.5, [position]);

  useFrame(({ clock }) => {
    if (!ref.current || reducedMotion) return;
    const t = clock.getElapsedTime();
    ref.current.position.x = position[0] + Math.sin(t * speed + phase) * drift;
    ref.current.position.y = position[1] + Math.cos(t * speed * 0.8 + phase) * 0.12;
  });

  const puffs: Array<{ pos: [number, number, number]; r: number }> = [
    { pos: [0, 0.08, 0], r: 0.62 },
    { pos: [-0.56, -0.05, 0.04], r: 0.46 },
    { pos: [0.58, -0.06, -0.02], r: 0.48 },
    { pos: [-0.26, 0.24, -0.08], r: 0.38 },
    { pos: [0.28, 0.2, 0.06], r: 0.34 },
  ];

  return (
    <group ref={ref} position={position} scale={scale}>
      {puffs.map((puff, idx) => (
        <mesh key={idx} position={puff.pos} castShadow={false} receiveShadow>
          <sphereGeometry args={[puff.r, 20, 16]} />
          <meshStandardMaterial color={PALETTE.cream} roughness={0.94} metalness={0} />
        </mesh>
      ))}
    </group>
  );
}

function StarField({ reducedMotion }: { reducedMotion: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const starGeo = useMemo(() => {
    const shape = createStarShape(0.22, 0.095, 5);
    return new THREE.ExtrudeGeometry(shape, {
      depth: 0.07,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.025,
      bevelSegments: 2,
    });
  }, []);

  const stars = useMemo(
    () => [
      { pos: [-4.8, 4.1, -3.5] as [number, number, number], s: 0.9, p: 0.2 },
      { pos: [-1.8, 4.9, -4.2] as [number, number, number], s: 0.65, p: 1.4 },
      { pos: [1.9, 4.3, -3.2] as [number, number, number], s: 1.05, p: 2.1 },
      { pos: [4.6, 3.8, -5.2] as [number, number, number], s: 0.8, p: 0.9 },
      { pos: [7.6, 4.2, -6.8] as [number, number, number], s: 1.0, p: 3.1 },
      { pos: [10.4, 3.7, -9.2] as [number, number, number], s: 0.72, p: 1.7 },
      { pos: [13.5, 4.5, -8.4] as [number, number, number], s: 0.95, p: 2.8 },
      { pos: [15.4, 2.9, -5.5] as [number, number, number], s: 0.65, p: 4.0 },
      { pos: [-3.4, 2.6, -6.8] as [number, number, number], s: 0.6, p: 2.4 },
      { pos: [6.2, 2.2, -3.1] as [number, number, number], s: 0.58, p: 3.7 },
      { pos: [0.3, 3.5, -7.2] as [number, number, number], s: 0.78, p: 0.4 },
      { pos: [12.1, 4.9, -11.5] as [number, number, number], s: 0.88, p: 5.0 },
    ],
    [],
  );

  useFrame(({ clock }) => {
    if (!groupRef.current || reducedMotion) return;
    const t = clock.getElapsedTime();
    groupRef.current.children.forEach((child, idx) => {
      const cfg = stars[idx];
      if (!cfg) return;
      const twinkle = 0.86 + Math.sin(t * 2.1 + cfg.p) * 0.16;
      child.scale.setScalar(cfg.s * twinkle);
      child.rotation.z = Math.sin(t * 0.9 + cfg.p) * 0.18;
      child.rotation.y = Math.cos(t * 0.6 + cfg.p) * 0.35;
    });
  });

  return (
    <group ref={groupRef}>
      {stars.map((s, idx) => (
        <mesh key={idx} geometry={starGeo} position={s.pos} scale={s.s}>
          <meshStandardMaterial
            color={PALETTE.gold}
            emissive="#FFBE3B"
            emissiveIntensity={0.48}
            roughness={0.55}
            metalness={0.1}
          />
        </mesh>
      ))}
    </group>
  );
}

function ClayTree({
  position,
  color = PALETTE.coral,
  scale = 1,
}: {
  position: [number, number, number];
  color?: string;
  scale?: number;
}) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.35, 0]} castShadow>
        <cylinderGeometry args={[0.075, 0.12, 0.7, 12]} />
        <meshStandardMaterial color={PALETTE.wood} roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.88, 0]} castShadow>
        <sphereGeometry args={[0.38, 18, 16]} />
        <meshStandardMaterial color={color} roughness={0.86} />
      </mesh>
      <mesh position={[-0.22, 0.72, 0.12]} castShadow>
        <sphereGeometry args={[0.24, 16, 14]} />
        <meshStandardMaterial color={color} roughness={0.86} />
      </mesh>
      <mesh position={[0.22, 0.74, -0.08]} castShadow>
        <sphereGeometry args={[0.26, 16, 14]} />
        <meshStandardMaterial color={color} roughness={0.86} />
      </mesh>
    </group>
  );
}

function FloatingBookProp({
  position,
  rotation,
  coverColor,
  ribbonColor,
  bookId,
  reducedMotion,
  soundEnabled,
  onSelect,
}: {
  position: [number, number, number];
  rotation: [number, number, number];
  coverColor: string;
  ribbonColor: string;
  bookId: string;
  reducedMotion: boolean;
  soundEnabled: boolean;
  onSelect?: (id: string) => void;
}) {
  const ref = useRef<THREE.Group>(null);
  const coverRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const [opened, setOpened] = useState(false);
  const phase = useMemo(() => position[0] * 1.4 + position[1], [position]);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime();
    if (!reducedMotion) {
      ref.current.position.y = position[1] + Math.sin(t * 1.5 + phase) * 0.14;
      ref.current.rotation.z = THREE.MathUtils.lerp(
        ref.current.rotation.z,
        rotation[2] + (hovered ? 0.16 : Math.sin(t * 0.8 + phase) * 0.05),
        0.1,
      );
    }
    const targetTilt = hovered ? rotation[0] - 0.35 : rotation[0];
    ref.current.rotation.x = THREE.MathUtils.lerp(ref.current.rotation.x, targetTilt, 0.12);
    const targetScale = hovered ? 1.15 : 1;
    ref.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.12);

    if (coverRef.current) {
      const targetAngle = opened ? -2.2 : hovered ? -0.35 : 0;
      coverRef.current.rotation.y = THREE.MathUtils.lerp(
        coverRef.current.rotation.y,
        targetAngle,
        0.1,
      );
    }
  });

  return (
    <group
      ref={ref}
      position={position}
      rotation={rotation}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = "auto";
      }}
      onClick={(e) => {
        e.stopPropagation();
        setOpened((prev) => !prev);
        playSoftChime(soundEnabled, 587.33);
        onSelect?.(bookId);
      }}
    >
      {/* Spine */}
      <mesh position={[-0.27, 0, 0]} castShadow>
        <cylinderGeometry args={[0.085, 0.085, 0.72, 12]} />
        <meshStandardMaterial color={coverColor} roughness={0.8} />
      </mesh>
      {/* Back cover */}
      <RoundedBox args={[0.52, 0.72, 0.04]} radius={0.02} position={[0, 0, -0.06]} castShadow>
        <meshStandardMaterial color={coverColor} roughness={0.8} />
      </RoundedBox>
      {/* Cream pages */}
      <RoundedBox args={[0.48, 0.66, 0.095]} radius={0.015} position={[0.01, 0, 0]} castShadow>
        <meshStandardMaterial color={PALETTE.cream} roughness={0.92} />
      </RoundedBox>
      {/* Hinged front cover */}
      <group ref={coverRef} position={[-0.25, 0, 0.06]}>
        <RoundedBox args={[0.52, 0.72, 0.04]} radius={0.02} position={[0.25, 0, 0]} castShadow>
          <meshStandardMaterial color={coverColor} roughness={0.78} />
        </RoundedBox>
        {/* Gold cover emblem */}
        <mesh position={[0.27, 0.06, 0.026]}>
          <circleGeometry args={[0.1, 20]} />
          <meshStandardMaterial color={PALETTE.gold} roughness={0.5} emissive="#FFBE3B" emissiveIntensity={0.22} />
        </mesh>
        {/* Ribbon strip */}
        <mesh position={[0.27, -0.17, 0.024]}>
          <boxGeometry args={[0.26, 0.06, 0.012]} />
          <meshStandardMaterial color={ribbonColor} roughness={0.78} />
        </mesh>
      </group>
    </group>
  );
}

/** Original clay owl mascot "Ollie" — blinks, tracks cursor, and waves cheerfully. */
function OwlMascot({
  position,
  reducedMotion,
  soundEnabled,
}: {
  position: [number, number, number];
  reducedMotion: boolean;
  soundEnabled: boolean;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const rightWingRef = useRef<THREE.Group>(null);
  const leftPupilRef = useRef<THREE.Mesh>(null);
  const rightPupilRef = useRef<THREE.Mesh>(null);
  const eyelidsRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const waveBoostRef = useRef(0);
  const blinkTimerRef = useRef(2.4);

  useFrame(({ clock, pointer }, delta) => {
    const t = clock.getElapsedTime();
    if (waveBoostRef.current > 0) {
      waveBoostRef.current = Math.max(0, waveBoostRef.current - delta);
    }

    if (rootRef.current && !reducedMotion) {
      rootRef.current.position.y = position[1] + Math.sin(t * 2.2) * 0.035;
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        0.15 + pointer.x * 0.22,
        0.07,
      );
    }

    if (headRef.current) {
      const targetYaw = reducedMotion ? 0 : pointer.x * 0.42;
      const targetPitch = reducedMotion ? 0 : -pointer.y * 0.22;
      headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, targetYaw, 0.1);
      headRef.current.rotation.x = THREE.MathUtils.lerp(
        headRef.current.rotation.x,
        targetPitch,
        0.1,
      );
    }

    const pupilX = reducedMotion ? 0 : THREE.MathUtils.clamp(pointer.x * 0.045, -0.04, 0.04);
    const pupilY = reducedMotion ? 0 : THREE.MathUtils.clamp(pointer.y * 0.035, -0.032, 0.032);
    if (leftPupilRef.current && rightPupilRef.current) {
      leftPupilRef.current.position.x = -0.175 + pupilX;
      leftPupilRef.current.position.y = 0.02 + pupilY;
      rightPupilRef.current.position.x = 0.175 + pupilX;
      rightPupilRef.current.position.y = 0.02 + pupilY;
    }

    // Friendly wing waving (idle cycle + hover + click boost)
    if (rightWingRef.current) {
      const excited = hovered || waveBoostRef.current > 0;
      const waveFreq = excited ? 9.5 : 3.2;
      const idleWave = Math.sin(t * waveFreq) * (excited ? 0.36 : 0.18);
      const baseLift = excited ? 1.85 : 1.15;
      rightWingRef.current.rotation.z = reducedMotion
        ? 0.9
        : THREE.MathUtils.lerp(rightWingRef.current.rotation.z, baseLift + idleWave, 0.14);
    }

    // Gentle blinking
    if (eyelidsRef.current && !reducedMotion) {
      blinkTimerRef.current -= delta;
      if (blinkTimerRef.current <= -0.14) {
        blinkTimerRef.current = 3.2 + Math.random() * 2.4;
      }
      const blinking = blinkTimerRef.current < 0;
      const targetScaleY = blinking ? 1 : 0.01;
      eyelidsRef.current.scale.y = THREE.MathUtils.lerp(
        eyelidsRef.current.scale.y,
        targetScaleY,
        0.45,
      );
    }
  });

  return (
    <group
      ref={rootRef}
      position={position}
      scale={1.08}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = "auto";
      }}
      onClick={(e) => {
        e.stopPropagation();
        waveBoostRef.current = 2.0;
        playOwlHoot(soundEnabled);
      }}
    >
      {/* Plump indigo body */}
      <mesh position={[0, 0.56, 0]} scale={[1, 1.08, 0.92]} castShadow>
        <sphereGeometry args={[0.56, 28, 24]} />
        <meshStandardMaterial color={PALETTE.indigo} roughness={0.86} />
      </mesh>
      {/* Cream sculpted belly (offset forward to avoid torso clipping) */}
      <mesh position={[0, 0.45, 0.28]} scale={[0.84, 0.94, 0.56]} castShadow>
        <sphereGeometry args={[0.45, 28, 22]} />
        <meshStandardMaterial color={PALETTE.cream} roughness={0.9} />
      </mesh>
      {/* Tiny scalloped feather buttons resting cleanly on cream belly */}
      {[-0.12, 0, 0.12].map((x, i) => (
        <mesh key={i} position={[x, 0.52 - Math.abs(x) * 0.15, 0.53]} scale={[1.1, 0.72, 0.35]}>
          <sphereGeometry args={[0.048, 12, 10]} />
          <meshStandardMaterial color={PALETTE.creamWarm} roughness={0.9} />
        </mesh>
      ))}

      {/* Feet */}
      {[-0.18, 0.18].map((x, i) => (
        <group key={i} position={[x, 0.04, 0.22]}>
          <mesh scale={[1.18, 0.55, 1.5]} castShadow>
            <sphereGeometry args={[0.105, 14, 12]} />
            <meshStandardMaterial color={PALETTE.gold} roughness={0.8} />
          </mesh>
        </group>
      ))}

      {/* Coral knitted scarf */}
      <mesh position={[0, 0.87, 0.03]} rotation={[Math.PI / 2 - 0.08, 0, 0]} castShadow>
        <torusGeometry args={[0.41, 0.105, 14, 32]} />
        <meshStandardMaterial color={PALETTE.coral} roughness={0.88} />
      </mesh>
      {/* Scarf trailing tail */}
      <RoundedBox
        args={[0.16, 0.36, 0.06]}
        radius={0.03}
        position={[0.25, 0.68, 0.39]}
        rotation={[0.25, 0.2, -0.22]}
        castShadow
      >
        <meshStandardMaterial color={PALETTE.coral} roughness={0.88} />
      </RoundedBox>

      {/* Left resting wing */}
      <group position={[-0.49, 0.68, 0.02]} rotation={[0, 0, -0.32]}>
        <mesh position={[-0.08, -0.18, 0]} scale={[0.46, 1.15, 0.75]} castShadow>
          <sphereGeometry args={[0.28, 18, 16]} />
          <meshStandardMaterial color={PALETTE.indigoLight} roughness={0.85} />
        </mesh>
      </group>

      {/* Right waving wing (pivots from shoulder) */}
      <group ref={rightWingRef} position={[0.46, 0.72, 0.05]} rotation={[0.08, 0, 1.15]}>
        <mesh position={[0.09, -0.2, 0]} scale={[0.46, 1.25, 0.75]} castShadow>
          <sphereGeometry args={[0.28, 18, 16]} />
          <meshStandardMaterial color={PALETTE.indigoLight} roughness={0.85} />
        </mesh>
      </group>

      {/* Head assembly tracking cursor */}
      <group ref={headRef} position={[0, 1.12, 0]}>
        <mesh scale={[1.08, 0.94, 0.96]} castShadow>
          <sphereGeometry args={[0.46, 28, 24]} />
          <meshStandardMaterial color={PALETTE.indigo} roughness={0.85} />
        </mesh>
        {/* Ear tufts */}
        {[-0.31, 0.31].map((x, i) => (
          <mesh
            key={i}
            position={[x, 0.38, -0.02]}
            rotation={[0, 0, x < 0 ? 0.38 : -0.38]}
            castShadow
          >
            <coneGeometry args={[0.13, 0.28, 14]} />
            <meshStandardMaterial color={PALETTE.indigoDark} roughness={0.86} />
          </mesh>
        ))}

        {/* Cream facial mask discs */}
        {[-0.175, 0.175].map((x, i) => (
          <mesh key={i} position={[x, 0.02, 0.35]} scale={[1, 1.02, 0.38]}>
            <sphereGeometry args={[0.195, 24, 18]} />
            <meshStandardMaterial color={PALETTE.cream} roughness={0.92} />
          </mesh>
        ))}

        {/* Pupils */}
        <mesh ref={leftPupilRef} position={[-0.175, 0.02, 0.45]}>
          <sphereGeometry args={[0.072, 18, 16]} />
          <meshStandardMaterial color="#1A193B" roughness={0.22} />
        </mesh>
        <mesh ref={rightPupilRef} position={[0.175, 0.02, 0.45]}>
          <sphereGeometry args={[0.072, 18, 16]} />
          <meshStandardMaterial color="#1A193B" roughness={0.22} />
        </mesh>

        {/* Tiny catchlights */}
        <mesh position={[-0.15, 0.055, 0.515]}>
          <sphereGeometry args={[0.022, 10, 10]} />
          <meshBasicMaterial color="#FFFFFF" />
        </mesh>
        <mesh position={[0.2, 0.055, 0.515]}>
          <sphereGeometry args={[0.022, 10, 10]} />
          <meshBasicMaterial color="#FFFFFF" />
        </mesh>

        {/* Blinking eyelids cleanly seated behind glasses */}
        <group ref={eyelidsRef} position={[0, 0.1, 0.47]} scale={[1, 0.01, 1]}>
          {[-0.175, 0.175].map((x, i) => (
            <mesh key={i} position={[x, -0.075, 0]} scale={[1.15, 0.85, 0.25]}>
              <sphereGeometry args={[0.088, 16, 12]} />
              <meshStandardMaterial color={PALETTE.cream} roughness={0.9} />
            </mesh>
          ))}
        </group>

        {/* Round gold spectacles */}
        {[-0.175, 0.175].map((x, i) => (
          <mesh key={i} position={[x, 0.02, 0.5]}>
            <torusGeometry args={[0.145, 0.021, 12, 32]} />
            <meshStandardMaterial color={PALETTE.gold} roughness={0.32} metalness={0.35} />
          </mesh>
        ))}
        <mesh position={[0, 0.03, 0.5]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.017, 0.017, 0.08, 10]} />
          <meshStandardMaterial color={PALETTE.gold} roughness={0.32} metalness={0.35} />
        </mesh>

        {/* Golden sculpted beak */}
        <mesh position={[0, -0.09, 0.46]} rotation={[Math.PI * 0.58, 0, 0]} castShadow>
          <coneGeometry args={[0.072, 0.18, 14]} />
          <meshStandardMaterial color={PALETTE.gold} roughness={0.72} />
        </mesh>
      </group>
    </group>
  );
}

function BookIsland({
  reducedMotion,
  soundEnabled,
  onBookSelect,
}: {
  reducedMotion: boolean;
  soundEnabled: boolean;
  onBookSelect?: (id: string) => void;
}) {
  const islandRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!islandRef.current || reducedMotion) return;
    const t = clock.getElapsedTime();
    islandRef.current.position.y = -0.75 + Math.sin(t * 0.7) * 0.09;
  });

  return (
    <group ref={islandRef} position={[2.3, -0.75, 0]}>
      {/* Tapered clay soil base pointing downward */}
      <mesh position={[0, -1.2, 0]} rotation={[Math.PI, 0, 0]} castShadow receiveShadow>
        <coneGeometry args={[3.55, 2.55, 20]} />
        <meshStandardMaterial color={PALETTE.soil} roughness={0.94} />
      </mesh>
      {/* Lower accent rock */}
      <mesh position={[0, -2.05, 0.15]} scale={[0.9, 0.8, 0.9]}>
        <dodecahedronGeometry args={[0.85, 0]} />
        <meshStandardMaterial color={PALETTE.soilDark} roughness={0.95} />
      </mesh>

      {/* Rounded grassy top cap */}
      <mesh position={[0, 0.02, 0]} scale={[1, 0.28, 1]} receiveShadow castShadow>
        <cylinderGeometry args={[3.65, 3.5, 1.35, 28]} />
        <meshStandardMaterial color={PALETTE.moss} roughness={0.92} />
      </mesh>

      {/* Stepping stones */}
      {[
        [-0.2, 0.24, 1.9, 0.34],
        [0.45, 0.24, 1.55, 0.3],
        [0.95, 0.24, 1.25, 0.28],
        [-0.85, 0.24, 1.5, 0.26],
      ].map(([x, y, z, r], i) => (
        <mesh key={i} position={[x, y, z]} scale={[1.2, 0.26, 0.95]} receiveShadow>
          <sphereGeometry args={[r, 14, 10]} />
          <meshStandardMaterial color={PALETTE.terracotta} roughness={0.88} />
        </mesh>
      ))}

      {/* Cozy Storybook Library Pavilion */}
      <group position={[-0.75, 0.22, -0.45]} rotation={[0, 0.25, 0]}>
        {/* Stone plinth */}
        <RoundedBox args={[2.55, 0.28, 2.25]} radius={0.08} position={[0, 0.14, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={PALETTE.creamWarm} roughness={0.9} />
        </RoundedBox>
        {/* Cream walls */}
        <RoundedBox args={[2.25, 1.72, 1.95]} radius={0.14} position={[0, 1.1, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={PALETTE.cream} roughness={0.88} />
        </RoundedBox>
        {/* Arched doorway recess */}
        <RoundedBox args={[0.78, 1.18, 0.12]} radius={0.18} position={[0, 0.82, 0.95]}>
          <meshStandardMaterial color="#3E2A22" roughness={0.9} />
        </RoundedBox>
        {/* Warm glow inside door */}
        <mesh position={[0, 0.8, 0.96]}>
          <planeGeometry args={[0.56, 0.96]} />
          <meshStandardMaterial
            color={PALETTE.goldWarm}
            emissive="#FFB93A"
            emissiveIntensity={0.85}
            roughness={0.5}
          />
        </mesh>
        {/* Door arch frame */}
        <mesh position={[0, 1.05, 0.99]}>
          <torusGeometry args={[0.37, 0.065, 10, 24, Math.PI]} />
          <meshStandardMaterial color={PALETTE.indigo} roughness={0.82} />
        </mesh>

        {/* Glowing arched side windows */}
        {[-0.74, 0.74].map((x, i) => (
          <group key={i} position={[x, 1.12, 0.98]}>
            <RoundedBox args={[0.38, 0.56, 0.08]} radius={0.12}>
              <meshStandardMaterial
                color={PALETTE.goldWarm}
                emissive="#FFC242"
                emissiveIntensity={0.78}
                roughness={0.4}
              />
            </RoundedBox>
          </group>
        ))}

        {/* Hanging golden lanterns */}
        {[-0.58, 0.58].map((x, i) => (
          <group key={i} position={[x, 1.38, 1.1]}>
            <mesh>
              <sphereGeometry args={[0.1, 14, 12]} />
              <meshStandardMaterial
                color={PALETTE.gold}
                emissive="#FFBA33"
                emissiveIntensity={1.2}
                roughness={0.3}
              />
            </mesh>
          </group>
        ))}
        <pointLight position={[0, 1.3, 1.65]} intensity={3.2} distance={5.5} color="#FFD37A" />

        {/* Indigo & Coral storybook pitched roof */}
        <group position={[0, 2.25, 0]}>
          <mesh position={[-0.68, 0.16, 0]} rotation={[0, 0, 0.58]} castShadow>
            <boxGeometry args={[1.65, 0.22, 2.38]} />
            <meshStandardMaterial color={PALETTE.indigo} roughness={0.82} />
          </mesh>
          <mesh position={[0.68, 0.16, 0]} rotation={[0, 0, -0.58]} castShadow>
            <boxGeometry args={[1.65, 0.22, 2.38]} />
            <meshStandardMaterial color={PALETTE.indigo} roughness={0.82} />
          </mesh>
          {/* Decorative coral roof shingle ridge sitting cleanly atop the peak */}
          {[-0.78, -0.26, 0.26, 0.78].map((z, i) => (
            <RoundedBox key={i} args={[0.42, 0.24, 0.36]} radius={0.07} position={[0, 0.66, z]} castShadow>
              <meshStandardMaterial
                color={i % 2 === 0 ? PALETTE.coral : PALETTE.indigoLight}
                roughness={0.82}
              />
            </RoundedBox>
          ))}
          {/* Round glowing attic window */}
          <mesh position={[0, 0.08, 1.02]}>
            <circleGeometry args={[0.25, 22]} />
            <meshStandardMaterial
              color={PALETTE.goldWarm}
              emissive="#FFC03D"
              emissiveIntensity={0.85}
            />
          </mesh>
          <mesh position={[0, 0.08, 1.03]}>
            <torusGeometry args={[0.25, 0.045, 10, 24]} />
            <meshStandardMaterial color={PALETTE.indigo} roughness={0.8} />
          </mesh>
        </group>
      </group>

      {/* Trees around Book Island */}
      <ClayTree position={[-2.35, 0.22, -0.2]} color={PALETTE.coral} scale={1.08} />
      <ClayTree position={[-1.95, 0.22, -1.75]} color={PALETTE.indigoLight} scale={1.2} />
      <ClayTree position={[1.45, 0.22, -1.85]} color={PALETTE.coralSoft} scale={0.96} />
      <ClayTree position={[2.4, 0.22, -0.55]} color={PALETTE.indigoLight} scale={0.85} />

      {/* Tiny decorative bushes */}
      {[
        [-1.9, 0.32, 0.95, PALETTE.mossDark],
        [2.1, 0.3, 0.72, PALETTE.mossDark],
        [0.45, 0.3, -1.9, PALETTE.indigoLight],
      ].map(([x, y, z, color], idx) => (
        <mesh key={idx} position={[x as number, y as number, z as number]} scale={[1.25, 0.8, 1]} castShadow>
          <sphereGeometry args={[0.3, 14, 12]} />
          <meshStandardMaterial color={color as string} roughness={0.9} />
        </mesh>
      ))}

      {/* Ollie the Owl Mascot perched proudly in front */}
      <OwlMascot
        position={[1.15, 0.22, 0.85]}
        reducedMotion={reducedMotion}
        soundEnabled={soundEnabled}
      />

      {/* Interactive Floating Clay Books */}
      <FloatingBookProp
        position={[1.35, 2.55, 0.2]}
        rotation={[0.25, -0.35, -0.18]}
        coverColor={PALETTE.coral}
        ribbonColor={PALETTE.gold}
        bookId="lantern-keeper"
        reducedMotion={reducedMotion}
        soundEnabled={soundEnabled}
        onSelect={onBookSelect}
      />
      <FloatingBookProp
        position={[2.35, 2.15, -0.5]}
        rotation={[0.18, -0.55, 0.22]}
        coverColor={PALETTE.gold}
        ribbonColor={PALETTE.indigo}
        bookId="whispering-river"
        reducedMotion={reducedMotion}
        soundEnabled={soundEnabled}
        onSelect={onBookSelect}
      />
      <FloatingBookProp
        position={[-2.25, 2.65, 0.5]}
        rotation={[0.15, 0.45, 0.14]}
        coverColor={PALETTE.indigo}
        ribbonColor={PALETTE.sky}
        bookId="clockwork-atlas"
        reducedMotion={reducedMotion}
        soundEnabled={soundEnabled}
        onSelect={onBookSelect}
      />
    </group>
  );
}

function CourseIsland({ reducedMotion }: { reducedMotion: boolean }) {
  const islandRef = useRef<THREE.Group>(null);
  const telescopeRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (islandRef.current && !reducedMotion) {
      islandRef.current.position.y = -1.1 + Math.sin(t * 0.65 + 1.4) * 0.11;
    }
    if (telescopeRef.current && !reducedMotion) {
      telescopeRef.current.rotation.y = Math.sin(t * 0.45) * 0.28 - 0.3;
    }
  });

  return (
    <group ref={islandRef} position={[11.2, -1.1, -6.8]}>
      {/* Soil base tapering downward */}
      <mesh position={[0, -1.1, 0]} rotation={[Math.PI, 0, 0]} castShadow receiveShadow>
        <coneGeometry args={[3.3, 2.4, 20]} />
        <meshStandardMaterial color={PALETTE.soil} roughness={0.94} />
      </mesh>
      {/* Grass cap */}
      <mesh position={[0, 0.04, 0]} scale={[1, 0.28, 1]} receiveShadow castShadow>
        <cylinderGeometry args={[3.4, 3.25, 1.35, 28]} />
        <meshStandardMaterial color={PALETTE.skySoft} roughness={0.86} />
      </mesh>
      {/* Warm wooden classroom deck */}
      <RoundedBox args={[3.5, 0.18, 2.5]} radius={0.07} position={[0, 0.25, 0.1]} castShadow receiveShadow>
        <meshStandardMaterial color={PALETTE.wood} roughness={0.88} />
      </RoundedBox>

      {/* Observatory Classroom Tower */}
      <group position={[0.1, 0.35, -0.3]}>
        <mesh position={[0, 0.95, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.05, 1.2, 1.9, 28]} />
          <meshStandardMaterial color={PALETTE.cream} roughness={0.88} />
        </mesh>
        {/* Warm gold dome roof */}
        <mesh position={[0, 1.9, 0]} castShadow>
          <sphereGeometry args={[1.08, 28, 20, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color={PALETTE.gold} roughness={0.55} metalness={0.18} />
        </mesh>
        {/* Coral arched door cleanly protruding from front tower wall */}
        <group position={[0, 0.44, 1.18]}>
          <RoundedBox args={[0.62, 0.88, 0.14]} radius={0.16}>
            <meshStandardMaterial color={PALETTE.indigo} roughness={0.84} />
          </RoundedBox>
          <RoundedBox args={[0.48, 0.78, 0.16]} radius={0.14} position={[0, -0.02, 0.02]}>
            <meshStandardMaterial color={PALETTE.coral} roughness={0.8} />
          </RoundedBox>
          <mesh position={[0.13, -0.04, 0.12]}>
            <sphereGeometry args={[0.036, 12, 10]} />
            <meshStandardMaterial color={PALETTE.gold} roughness={0.4} metalness={0.3} />
          </mesh>
        </group>
        {/* Side round glowing windows cleanly outside curved cylinder */}
        {[-1, 1].map((side, i) => (
          <group
            key={i}
            position={[side * 0.76, 1.28, 0.88]}
            rotation={[0, side * 0.72, 0]}
          >
            <mesh>
              <torusGeometry args={[0.21, 0.036, 10, 24]} />
              <meshStandardMaterial color={PALETTE.indigo} roughness={0.82} />
            </mesh>
            <mesh position={[0, 0, 0.01]}>
              <circleGeometry args={[0.19, 20]} />
              <meshStandardMaterial
                color={PALETTE.goldWarm}
                emissive="#FFBA33"
                emissiveIntensity={0.85}
              />
            </mesh>
          </group>
        ))}

        {/* Pivoting Telescope */}
        <group ref={telescopeRef} position={[0.35, 2.45, 0.25]} rotation={[0.48, -0.3, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.14, 0.2, 1.15, 16]} />
            <meshStandardMaterial color={PALETTE.indigo} roughness={0.62} metalness={0.15} />
          </mesh>
          <mesh position={[0, 0.6, 0]}>
            <cylinderGeometry args={[0.18, 0.16, 0.14, 16]} />
            <meshStandardMaterial color={PALETTE.gold} roughness={0.42} metalness={0.35} />
          </mesh>
        </group>
        <pointLight position={[0, 1.2, 1.5]} intensity={2.4} distance={4.8} color="#FFE4A3" />
      </group>

      {/* Giant creative clay pencils in ceramic jar */}
      <group position={[-1.55, 0.35, 0.45]}>
        <mesh position={[0, 0.32, 0]} castShadow>
          <cylinderGeometry args={[0.32, 0.26, 0.64, 18]} />
          <meshStandardMaterial color={PALETTE.creamWarm} roughness={0.85} />
        </mesh>
        {[
          { x: -0.09, z: 0.04, rot: 0.18, col: PALETTE.coral },
          { x: 0.08, z: -0.05, rot: -0.15, col: PALETTE.indigo },
          { x: 0.01, z: 0.08, rot: 0.04, col: PALETTE.gold },
        ].map((p, idx) => (
          <group key={idx} position={[p.x, 0.85, p.z]} rotation={[0, 0, p.rot]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.075, 0.075, 0.95, 10]} />
              <meshStandardMaterial color={p.col} roughness={0.8} />
            </mesh>
            <mesh position={[0, 0.56, 0]}>
              <coneGeometry args={[0.075, 0.2, 10]} />
              <meshStandardMaterial color="#F2D4B6" roughness={0.85} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Stacked colorful course workbooks */}
      <group position={[1.5, 0.42, 0.55]}>
        {[
          { y: 0, col: PALETTE.indigo, r: 0.06 },
          { y: 0.19, col: PALETTE.coral, r: -0.12 },
          { y: 0.38, col: PALETTE.gold, r: 0.09 },
        ].map((b, i) => (
          <RoundedBox key={i} args={[0.92, 0.18, 0.66]} radius={0.03} position={[0, b.y, 0]} rotation={[0, b.r, 0]} castShadow>
            <meshStandardMaterial color={b.col} roughness={0.82} />
          </RoundedBox>
        ))}
      </group>

      {/* Floating origami charm badges */}
      <Float speed={reducedMotion ? 0 : 2.2} rotationIntensity={reducedMotion ? 0 : 0.45} floatIntensity={reducedMotion ? 0 : 0.4}>
        <mesh position={[-1.9, 2.3, 0.6]} rotation={[0.4, 0.6, 0.2]} castShadow>
          <octahedronGeometry args={[0.3, 0]} />
          <meshStandardMaterial color={PALETTE.coral} roughness={0.78} />
        </mesh>
      </Float>
      <Float speed={reducedMotion ? 0 : 1.9} rotationIntensity={reducedMotion ? 0 : 0.5} floatIntensity={reducedMotion ? 0 : 0.45}>
        <mesh position={[2.2, 2.6, -0.4]} rotation={[0.2, 0.9, -0.3]} castShadow>
          <octahedronGeometry args={[0.32, 0]} />
          <meshStandardMaterial color={PALETTE.gold} emissive="#FFBE3B" emissiveIntensity={0.28} roughness={0.55} />
        </mesh>
      </Float>

      <ClayTree position={[-2.2, 0.22, -1.2]} color={PALETTE.coralSoft} scale={0.95} />
      <ClayTree position={[2.1, 0.22, -1.4]} color={PALETTE.indigoLight} scale={1.08} />
    </group>
  );
}

function CloudBridge({ reducedMotion }: { reducedMotion: boolean }) {
  const stones: Array<[number, number, number, number]> = [
    [4.4, -0.8, -1.7, 0.42],
    [5.8, -0.95, -2.9, 0.48],
    [7.2, -1.05, -4.1, 0.44],
    [8.6, -1.15, -5.2, 0.5],
  ];

  return (
    <group>
      {stones.map(([x, y, z, s], idx) => (
        <ClayCloud
          key={idx}
          position={[x, y, z]}
          scale={s}
          speed={0.4}
          drift={0.14}
          reducedMotion={reducedMotion}
        />
      ))}
    </group>
  );
}

function CameraFlightRig({
  scrollProgressRef,
  reducedMotion,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
}) {
  const { camera } = useThree();
  const currentLookAt = useRef(new THREE.Vector3(-0.2, 0.7, 0));
  const posCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.1, 2.0, 11.4),
        new THREE.Vector3(4.2, 2.5, 6.8),
        new THREE.Vector3(8.1, 1.85, 2.4),
      ]),
    [],
  );
  const lookCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.2, 0.55, 0.0),
        new THREE.Vector3(4.9, 0.35, -3.2),
        new THREE.Vector3(9.1, 0.2, -6.7),
      ]),
    [],
  );
  const smoothedT = useRef(0);
  const tmpPosRef = useRef(new THREE.Vector3());
  const tmpLookRef = useRef(new THREE.Vector3());

  useFrame(({ pointer }) => {
    const targetT = THREE.MathUtils.clamp(scrollProgressRef.current, 0, 1);
    smoothedT.current = reducedMotion
      ? targetT
      : THREE.MathUtils.lerp(smoothedT.current, targetT, 0.075);

    const tmpPos = tmpPosRef.current;
    const tmpLook = tmpLookRef.current;
    posCurve.getPointAt(smoothedT.current, tmpPos);
    lookCurve.getPointAt(smoothedT.current, tmpLook);

    if (!reducedMotion) {
      tmpPos.x += pointer.x * 0.38;
      tmpPos.y += pointer.y * 0.2;
    }

    camera.position.lerp(tmpPos, reducedMotion ? 0.25 : 0.12);
    currentLookAt.current.lerp(tmpLook, reducedMotion ? 0.25 : 0.12);
    camera.lookAt(currentLookAt.current);
  });

  return null;
}

export function StorybookWorld3D({
  scrollProgressRef,
  reducedMotion,
  soundEnabled,
  onBookSelect,
}: World3DProps) {
  return (
    <Canvas
      shadows
      dpr={[1, 1.75]}
      camera={{ position: [-0.1, 2.0, 11.4], fov: 40, near: 0.1, far: 140 }}
      gl={{ antialias: true, powerPreference: "high-performance", alpha: false }}
      role="img"
      aria-label="Interactive 3D storybook scene with Book Island, waving owl mascot Ollie, drifting clouds, stars, and Course Island."
    >
      <SkyDome scrollProgressRef={scrollProgressRef} />

      <hemisphereLight args={["#DFF2FF", "#CFE4F5", 1.35]} />
      <directionalLight
        position={[7, 11, 8]}
        intensity={1.55}
        color="#FFF3DC"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-near={1}
        shadow-camera-far={34}
        shadow-camera-left={-12}
        shadow-camera-right={18}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
        shadow-bias={-0.0005}
      />
      <directionalLight position={[-8, 5, -6]} intensity={0.65} color="#A3D9FF" />

      <CameraFlightRig scrollProgressRef={scrollProgressRef} reducedMotion={reducedMotion} />

      <StarField reducedMotion={reducedMotion} />

      {/* Drifting matte-clay clouds */}
      <ClayCloud position={[-4.5, 2.5, -2.8]} scale={1.15} speed={0.22} drift={0.5} reducedMotion={reducedMotion} />
      <ClayCloud position={[5.6, 3.1, -3.5]} scale={0.95} speed={0.2} drift={0.45} reducedMotion={reducedMotion} />
      <ClayCloud position={[-2.2, -2.5, 1.6]} scale={1.35} speed={0.18} drift={0.35} reducedMotion={reducedMotion} />
      <ClayCloud position={[7.0, 2.2, -9.5]} scale={1.45} speed={0.16} drift={0.6} reducedMotion={reducedMotion} />
      <ClayCloud position={[15.0, 1.8, -6.2]} scale={1.2} speed={0.19} drift={0.45} reducedMotion={reducedMotion} />

      <BookIsland
        reducedMotion={reducedMotion}
        soundEnabled={soundEnabled}
        onBookSelect={onBookSelect}
      />
      <CloudBridge reducedMotion={reducedMotion} />
      <CourseIsland reducedMotion={reducedMotion} />
    </Canvas>
  );
}
