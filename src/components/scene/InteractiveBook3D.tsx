"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import type { BookItem, BookSpread } from "@/lib/data";
import { playPageTurn, playSoftChime } from "@/lib/audio";

interface ShelfProps {
  books: BookItem[];
  activeBookId: string | null;
  spreadIndex: number;
  reducedMotion: boolean;
  soundEnabled: boolean;
  onSelectBook: (id: string | null) => void;
  onSpreadChange: (index: number) => void;
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
) {
  const words = text.split(" ");
  let line = "";
  let currY = y;
  for (let i = 0; i < words.length; i++) {
    const testLine = line + words[i] + " ";
    if (ctx.measureText(testLine).width > maxWidth && i > 0) {
      ctx.fillText(line.trim(), x, currY);
      line = words[i] + " ";
      currY += lineHeight;
    } else {
      line = testLine;
    }
  }
  ctx.fillText(line.trim(), x, currY);
}

function makePageTexture(
  side: "left" | "right",
  spread: BookSpread,
  bookTitle: string,
  accentColor: string,
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 680;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    // Warm cream paper with soft spine shadow
    const grad =
      side === "left"
        ? ctx.createLinearGradient(0, 0, canvas.width, 0)
        : ctx.createLinearGradient(canvas.width, 0, 0, 0);
    grad.addColorStop(0, "#FFFBF2");
    grad.addColorStop(0.84, "#FFF5E4");
    grad.addColorStop(1, "#E7D5BA");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle decorative frame
    ctx.strokeStyle = "rgba(43, 42, 107, 0.14)";
    ctx.lineWidth = 3;
    ctx.strokeRect(28, 28, canvas.width - 56, canvas.height - 56);

    // Corner dot accent
    ctx.fillStyle = accentColor;
    ctx.beginPath();
    ctx.arc(side === "left" ? 56 : canvas.width - 56, 62, 10, 0, Math.PI * 2);
    ctx.fill();

    // Header tag
    ctx.fillStyle = "#6E6D9A";
    ctx.font = "700 20px sans-serif";
    ctx.fillText(
      (side === "left" ? spread.leftTag : bookTitle).toUpperCase(),
      side === "left" ? 78 : 56,
      70,
    );

    // Main title
    ctx.fillStyle = "#2B2A6B";
    ctx.font = "800 38px sans-serif";
    wrapCanvasText(
      ctx,
      side === "left" ? spread.leftTitle : spread.rightTitle,
      56,
      152,
      canvas.width - 112,
      46,
    );

    // Decorative gold rule
    ctx.fillStyle = accentColor;
    ctx.fillRect(56, 224, 92, 6);

    // Story copy
    ctx.fillStyle = "#3A396E";
    ctx.font = "500 27px sans-serif";
    wrapCanvasText(
      ctx,
      side === "left" ? spread.leftBody : spread.rightBody,
      56,
      292,
      canvas.width - 112,
      44,
    );

    // Gentle footer motif
    ctx.fillStyle = "rgba(43, 42, 107, 0.55)";
    ctx.font = "700 20px sans-serif";
    ctx.fillText(
      side === "left" ? "MOONLEAF PRESS" : `PAGES ${spread.rightNumber}`,
      56,
      canvas.height - 54,
    );
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

function TactileBook({
  book,
  slotX,
  isActive,
  anyActive,
  spreadIndex,
  reducedMotion,
  soundEnabled,
  onSelect,
  onNextSpread,
}: {
  book: BookItem;
  slotX: number;
  isActive: boolean;
  anyActive: boolean;
  spreadIndex: number;
  reducedMotion: boolean;
  soundEnabled: boolean;
  onSelect: () => void;
  onNextSpread: () => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const coverHingeRef = useRef<THREE.Group>(null);
  const flipLeafRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  const [coverTexture, setCoverTexture] = useState<THREE.Texture | null>(null);
  useEffect(() => {
    let active = true;
    let loadedTex: THREE.Texture | null = null;
    const loader = new THREE.TextureLoader();
    loader.load(book.coverImage, (tex) => {
      if (!active) {
        tex.dispose();
        return;
      }
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      loadedTex = tex;
      setCoverTexture(tex);
    });
    return () => {
      active = false;
      loadedTex?.dispose();
    };
  }, [book.coverImage]);

  const currentSpread = book.spreads[Math.min(spreadIndex, book.spreads.length - 1)] ?? book.spreads[0];
  const prevSpread = book.spreads[Math.max(0, spreadIndex - 1)] ?? book.spreads[0];

  const leftTex = useMemo(
    () => makePageTexture("left", currentSpread, book.title, book.accentColor),
    [currentSpread, book.title, book.accentColor],
  );
  const rightTex = useMemo(
    () => makePageTexture("right", currentSpread, book.title, book.accentColor),
    [currentSpread, book.title, book.accentColor],
  );
  const flipFrontTex = useMemo(
    () => makePageTexture("right", prevSpread, book.title, book.accentColor),
    [prevSpread, book.title, book.accentColor],
  );

  useEffect(() => {
    return () => {
      leftTex.dispose();
      rightTex.dispose();
      flipFrontTex.dispose();
    };
  }, [leftTex, rightTex, flipFrontTex]);

  // Trigger smooth leaf flip animation when spreadIndex advances
  const flipProgress = useRef(1);
  const lastSpreadRef = useRef(spreadIndex);
  useEffect(() => {
    if (isActive && spreadIndex !== lastSpreadRef.current) {
      flipProgress.current = 0;
      lastSpreadRef.current = spreadIndex;
    }
  }, [isActive, spreadIndex]);

  useFrame(({ clock, pointer }, delta) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();

    const targetX = isActive ? 0.88 : anyActive ? slotX * 1.45 : slotX;
    const targetY = isActive ? 0.12 : anyActive ? -0.45 : hovered ? 0.2 : 0;
    const targetZ = isActive ? 1.55 : anyActive ? -2.2 : hovered ? 0.55 : 0;
    const targetScale = isActive ? 1.18 : anyActive ? 0.72 : hovered ? 1.07 : 1;

    const lerpAmt = reducedMotion ? 0.35 : 0.11;
    groupRef.current.position.lerp(new THREE.Vector3(targetX, targetY, targetZ), lerpAmt);
    groupRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), lerpAmt);

    const baseRotY = isActive ? 0 : hovered ? pointer.x * 0.22 - 0.1 : -0.18 + slotX * -0.04;
    const baseRotX = isActive ? -0.18 : hovered ? -0.12 - pointer.y * 0.14 : -0.08;
    const hoverWobble = !reducedMotion && !isActive ? Math.sin(t * 1.4 + slotX) * 0.025 : 0;

    groupRef.current.rotation.y = THREE.MathUtils.lerp(
      groupRef.current.rotation.y,
      baseRotY,
      lerpAmt,
    );
    groupRef.current.rotation.x = THREE.MathUtils.lerp(
      groupRef.current.rotation.x,
      baseRotX + hoverWobble,
      lerpAmt,
    );

    if (coverHingeRef.current) {
      const targetCoverAngle = isActive ? -Math.PI * 0.96 : hovered ? -0.22 : 0;
      coverHingeRef.current.rotation.y = THREE.MathUtils.lerp(
        coverHingeRef.current.rotation.y,
        targetCoverAngle,
        reducedMotion ? 0.4 : 0.1,
      );
    }

    if (flipLeafRef.current) {
      if (flipProgress.current < 1) {
        flipProgress.current = Math.min(1, flipProgress.current + delta * (reducedMotion ? 10 : 1.7));
        const eased = 1 - Math.pow(1 - flipProgress.current, 3);
        flipLeafRef.current.visible = true;
        flipLeafRef.current.rotation.y = -eased * Math.PI * 0.95;
      } else {
        flipLeafRef.current.visible = false;
      }
    }
  });

  const bookW = 1.65;
  const bookH = 2.2;

  return (
    <group
      ref={groupRef}
      position={[slotX, 0, 0]}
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
        if (!isActive) {
          playSoftChime(soundEnabled, 523.25);
          onSelect();
        } else {
          playPageTurn(soundEnabled);
          onNextSpread();
        }
      }}
    >
      {/* Rounded Spine */}
      <mesh position={[-bookW / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.145, 0.145, bookH, 16]} />
        <meshStandardMaterial color={book.coverColor} roughness={0.78} />
      </mesh>

      {/* Back hardcover */}
      <RoundedBox args={[bookW, bookH, 0.08]} radius={0.03} position={[0, 0, -0.11]} castShadow receiveShadow>
        <meshStandardMaterial color={book.coverColor} roughness={0.8} />
      </RoundedBox>

      {/* Right cream page block */}
      <RoundedBox args={[bookW - 0.08, bookH - 0.12, 0.16]} radius={0.02} position={[0.01, 0, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#FFF6E8" roughness={0.94} />
      </RoundedBox>

      {/* Right visible printed page */}
      <mesh position={[0.01, 0, 0.085]}>
        <planeGeometry args={[bookW - 0.14, bookH - 0.18]} />
        <meshStandardMaterial map={rightTex} roughness={0.9} />
      </mesh>

      {/* Coral ribbon bookmark peeking out bottom */}
      <mesh position={[0.25, -bookH / 2 - 0.12, 0.04]} rotation={[0.08, 0, 0.05]}>
        <boxGeometry args={[0.14, 0.36, 0.018]} />
        <meshStandardMaterial color="#FF7A6B" roughness={0.85} />
      </mesh>

      {/* Turning leaf (animates smoothly on page change) */}
      <group ref={flipLeafRef} position={[-bookW / 2 + 0.03, 0, 0.095]} visible={false}>
        <mesh position={[bookW / 2 - 0.03, 0, 0.006]}>
          <planeGeometry args={[bookW - 0.14, bookH - 0.18]} />
          <meshStandardMaterial map={flipFrontTex} roughness={0.9} side={THREE.DoubleSide} />
        </mesh>
      </group>

      {/* Hinged Front Cover + Inside Left Page */}
      <group ref={coverHingeRef} position={[-bookW / 2, 0, 0.1]}>
        <RoundedBox args={[bookW, bookH, 0.08]} radius={0.03} position={[bookW / 2, 0, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={book.coverColor} roughness={0.78} />
        </RoundedBox>

        {/* Illustrated Matte-Clay Cover Art */}
        <mesh position={[bookW / 2 + 0.02, 0, 0.044]}>
          <planeGeometry args={[bookW - 0.14, bookH - 0.14]} />
          <meshStandardMaterial
            map={coverTexture ?? undefined}
            color={coverTexture ? "#FFFFFF" : book.coverColor}
            roughness={0.68}
          />
        </mesh>

        {/* Inside Left Spread Page (visible when cover swings open) */}
        <mesh position={[bookW / 2 + 0.01, 0, -0.046]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[bookW - 0.14, bookH - 0.18]} />
          <meshStandardMaterial map={leftTex} roughness={0.9} />
        </mesh>
      </group>
    </group>
  );
}

export function InteractiveBookShelf3D({
  books,
  activeBookId,
  spreadIndex,
  reducedMotion,
  soundEnabled,
  onSelectBook,
  onSpreadChange,
}: ShelfProps) {
  const displayBooks = books.slice(0, 3);
  const positions = displayBooks.length === 1 ? [0] : displayBooks.length === 2 ? [-1.5, 1.5] : [-2.35, 0, 2.35];

  return (
    <Canvas
      shadows
      dpr={[1, 1.75]}
      camera={{ position: [0, 0.35, 7.25], fov: 36 }}
      gl={{ antialias: true, powerPreference: "high-performance", alpha: true }}
      role="img"
      aria-label="Interactive 3D bookshelf featuring three hardcover storybooks. Hover to tilt, click to open, and turn illustrated pages."
    >
      <hemisphereLight args={["#FFFDF8", "#E6D0B1", 1.35]} />
      <directionalLight
        position={[4, 7, 6]}
        intensity={1.35}
        color="#FFF4DF"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <directionalLight position={[-5, 3, -3]} intensity={0.45} color="#A6DCFF" />

      {displayBooks.map((book, idx) => (
        <TactileBook
          key={book.id}
          book={book}
          slotX={positions[idx] ?? 0}
          isActive={activeBookId === book.id}
          anyActive={Boolean(activeBookId)}
          spreadIndex={activeBookId === book.id ? spreadIndex : 0}
          reducedMotion={reducedMotion}
          soundEnabled={soundEnabled}
          onSelect={() => {
            onSelectBook(book.id);
            onSpreadChange(0);
          }}
          onNextSpread={() => {
            const next = (spreadIndex + 1) % book.spreads.length;
            onSpreadChange(next);
          }}
        />
      ))}

      <ContactShadows
        position={[0, -1.5, 0]}
        opacity={0.22}
        scale={12}
        blur={2.4}
        far={4}
        color="#2B2A6B"
      />
    </Canvas>
  );
}
