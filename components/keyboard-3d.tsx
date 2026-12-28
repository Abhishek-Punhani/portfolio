"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import * as THREE from "three";
import { keys } from "@/lib/keys";

const PITCH = 1.12;
const looks = [["#f3f2ec", "#15161a"], ["#3557e6", "#ffffff"], ["#343842", "#f3f2ec"], ["#f0b840", "#15161a"], ["#343842", "#f0b840"]];

// A keycap: a rounded box, narrower at the top
function cap() {
  const g = new RoundedBoxGeometry(1, 0.72, 1, 5, 0.13), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const s = 1 - 0.2 * (p.getY(i) / 0.72 + 0.5); p.setX(i, p.getX(i) * s); p.setZ(i, p.getZ(i) * s); }
  g.computeVertexNormals();
  return g;
}
function face(k: (typeof keys)[number], ink: string) {
  const cv = document.createElement("canvas"); cv.width = cv.height = 192;
  const c = cv.getContext("2d")!; c.fillStyle = ink;
  if (k.path) { c.translate(24, 24); c.scale(6, 6); c.fill(new Path2D(k.path)); }
  else { c.font = '600 74px "Chakra Petch"'; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(k.name, 96, 100); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

type Shared = { down: React.RefObject<number[]>; at: number; pick: (i: number) => void; cols: number };
function Board({ down, at, pick, cols }: Shared) {
  const rows = Math.ceil(keys.length / cols), W = cols * PITCH, D = rows * PITCH;
  const board = useRef<THREE.Group>(null), caps = useRef<(THREE.Group | null)[]>([]);
  const { viewport } = useThree();
  const geo = useMemo(cap, []);
  const base = useMemo(() => new RoundedBoxGeometry(W + 0.5, 0.6, D + 0.5, 5, 0.22), [W, D]);
  const faces = useMemo(() => keys.map((k, i) => face(k, looks[i % 5][1])), []);
  useEffect(() => () => { geo.dispose(); faces.forEach((f) => f.dispose()); }, [geo, faces]);
  useEffect(() => () => base.dispose(), [base]);

  useFrame(({ pointer, clock }, dt) => {
    const f = 1 - Math.exp(-14 * Math.min(dt, 0.05)), slow = 1 - Math.exp(-4 * Math.min(dt, 0.05));
    const b = board.current!;
    b.rotation.y += ((cols > 3 ? -0.22 : -0.1) + pointer.x * 0.22 - b.rotation.y) * slow;
    b.rotation.x += (-pointer.y * 0.1 - b.rotation.x) * slow;
    const t = clock.elapsedTime;
    caps.current.forEach((c, i) => {
      if (!c) return;
      down.current[i] = Math.max(0, down.current[i] - dt);
      // a slow wave runs over the keys while nobody touches them
      const wave = Math.max(0, Math.sin(t * 1.3 - (i % cols) * 0.55 - Math.floor(i / cols) * 0.4) - 0.82) * 0.7;
      const y = down.current[i] > 0 ? -0.26 : i === at ? 0.16 : wave;
      c.position.y += (y - c.position.y) * f;
    });
  });

  return (
    <group ref={board} position={[0, 0, cols > 3 ? -0.5 : -0.9]} scale={Math.min(cols > 3 ? 1.45 : 1.1, viewport.width / (W + (cols > 3 ? 1.6 : 2.2)))}>
      <mesh geometry={base} position={[0, -0.5, 0]}><meshStandardMaterial color="#22252d" roughness={0.65} /></mesh>
      {keys.map((k, i) => (
        <group key={k.name} position={[((i % cols) - (cols - 1) / 2) * PITCH, 0, (Math.floor(i / cols) - (rows - 1) / 2) * PITCH]}>
          <group ref={(g) => { caps.current[i] = g; }} onPointerOver={(e) => { e.stopPropagation(); if (e.pointerType === "mouse") pick(i); }} onPointerDown={(e) => { e.stopPropagation(); pick(i); }}>
            <mesh geometry={geo}><meshStandardMaterial color={looks[i % 5][0]} roughness={0.5} /></mesh>
            <mesh position={[0, 0.364, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.56, 0.56]} /><meshBasicMaterial map={faces[i]} transparent toneMapped={false} /></mesh>
          </group>
        </group>
      ))}
    </group>
  );
}

export default function Keyboard3D({ seen, wide, at, pick, down }: { seen: boolean; wide: boolean } & Omit<Shared, "cols">) {
  const [ready, setReady] = useState(false);
  useEffect(() => { document.fonts.load('600 74px "Chakra Petch"', "AWS").finally(() => setReady(true)); }, []);
  if (!ready) return null;
  return (
    <Canvas frameloop={seen ? "always" : "never"} dpr={[1, 2]} gl={{ alpha: true }} style={{ touchAction: "pan-y" }}
      camera={{ position: [0, 10, 8.4], fov: 32 }} onCreated={({ camera }) => camera.lookAt(0, -0.2, 0)}>
      <ambientLight intensity={1.5} />
      <directionalLight position={[-4, 9, 4]} intensity={2.4} />
      <directionalLight position={[6, 3, -4]} intensity={0.8} color="#8fa3ff" />
      <Board down={down} at={at} pick={pick} cols={wide ? 7 : 3} />
    </Canvas>
  );
}
