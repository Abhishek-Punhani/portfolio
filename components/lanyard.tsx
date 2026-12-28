"use client";
// Physics lanyard from the Technex '26 404 page (originally React Bits, reactbits.dev),
// reworked: the artwork is drawn at runtime, it hangs off-centre, and it pauses off screen.
import { useEffect, useRef, useState } from "react";
import { Canvas, extend, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, useGLTF } from "@react-three/drei";
import { BallCollider, CuboidCollider, Physics, RigidBody, useRopeJoint, useSphericalJoint } from "@react-three/rapier";
import { MeshLineGeometry, MeshLineMaterial } from "meshline";
import * as THREE from "three";
import { drawCard, drawStrap, type CardText } from "@/lib/card-art";

extend({ MeshLineGeometry, MeshLineMaterial });
const LineGeometry = "meshLineGeometry" as any;
const LineMaterial = "meshLineMaterial" as any;

export default function Lanyard({ text, offset = 0 }: { text: CardText; offset?: number }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [art, setArt] = useState<{ card: THREE.Texture; strap: THREE.Texture } | null>(null);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    io.observe(wrap.current!);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    let live = true;
    drawCard(text).then((cv) => {
      if (!live) return;
      const card = new THREE.CanvasTexture(cv);
      card.flipY = false; card.colorSpace = THREE.SRGBColorSpace; card.anisotropy = 16;
      const strap = new THREE.CanvasTexture(drawStrap());
      strap.colorSpace = THREE.SRGBColorSpace;
      strap.wrapS = strap.wrapT = THREE.RepeatWrapping;
      setArt({ card, strap });
    });
    return () => { live = false; };
  }, [text]);

  return (
    <div ref={wrap} className="h-full w-full">
      <Canvas camera={{ position: [0, 0, 14], fov: 20 }} dpr={[1, 2]} gl={{ alpha: true }}
        frameloop={visible ? "always" : "never"} style={{ touchAction: "pan-y" }}>
        <ambientLight intensity={Math.PI * 0.8} />
        {art && (
          <Physics gravity={[0, -40, 0]} timeStep={1 / 60}>
            <Band {...art} offset={offset} />
          </Physics>
        )}
        <Environment blur={0.75}>
          <Lightformer intensity={2} position={[0, -1, 5]} rotation={[0, 0, Math.PI / 3]} scale={[100, 0.1, 1]} />
          <Lightformer intensity={3} position={[-1, -1, 1]} rotation={[0, 0, Math.PI / 3]} scale={[100, 0.1, 1]} />
          <Lightformer intensity={3} position={[1, 1, 1]} rotation={[0, 0, Math.PI / 3]} scale={[100, 0.1, 1]} />
          <Lightformer intensity={6} position={[-10, 0, 14]} rotation={[0, Math.PI / 2, Math.PI / 3]} scale={[100, 10, 1]} />
        </Environment>
      </Canvas>
    </div>
  );
}

function Band({ card: cardTex, strap, offset }: { card: THREE.Texture; strap: THREE.Texture; offset: number }) {
  const width = useThree((s) => s.viewport.width);
  const x = useState(() => width * offset)[0];
  const band = useRef<any>(null), fixed = useRef<any>(null), card = useRef<any>(null);
  const j1 = useRef<any>(null), j2 = useRef<any>(null), j3 = useRef<any>(null);
  const [tmp] = useState(() => ({ vec: new THREE.Vector3(), ang: new THREE.Vector3(), rot: new THREE.Vector3(), dir: new THREE.Vector3() }));
  const { vec, ang, rot, dir } = tmp;
  const { nodes, materials } = useGLTF("/card.glb", false) as any;
  const [curve] = useState(() => {
    const c = new THREE.CatmullRomCurve3([0, 1, 2, 3].map(() => new THREE.Vector3()));
    c.curveType = "chordal";
    return c;
  });
  const [dragged, drag] = useState<THREE.Vector3 | null>(null);
  const [hovered, hover] = useState(false);

  useRopeJoint(fixed, j1, [[0, 0, 0], [0, 0, 0], 1]);
  useRopeJoint(j1, j2, [[0, 0, 0], [0, 0, 0], 1]);
  useRopeJoint(j2, j3, [[0, 0, 0], [0, 0, 0], 1]);
  useSphericalJoint(j3, card, [[0, 0, 0], [0, 1.45, 0]]);

  useEffect(() => {
    if (!hovered) return;
    document.body.style.cursor = dragged ? "grabbing" : "grab";
    document.body.dataset.cursor = "Swing"; // the word in the ring
    return () => { document.body.style.cursor = ""; delete document.body.dataset.cursor; };
  }, [hovered, dragged]);

  useFrame((state, delta) => {
    if (dragged) {
      vec.set(state.pointer.x, state.pointer.y, 0.5).unproject(state.camera);
      dir.copy(vec).sub(state.camera.position).normalize();
      vec.add(dir.multiplyScalar(state.camera.position.length()));
      [card, j1, j2, j3, fixed].forEach((r) => r.current?.wakeUp());
      card.current?.setNextKinematicTranslation({ x: vec.x - dragged.x, y: vec.y - dragged.y, z: vec.z - dragged.z });
    }
    if (!fixed.current) return;
    const dt = Math.min(delta, 0.05);
    [j1, j2].forEach((r) => {
      r.current.lerped ??= new THREE.Vector3().copy(r.current.translation());
      const d = Math.max(0.1, Math.min(1, r.current.lerped.distanceTo(r.current.translation())));
      r.current.lerped.lerp(r.current.translation(), Math.min(1, dt * d * 50));
    });
    curve.points[0].copy(j3.current.translation());
    curve.points[1].copy(j2.current.lerped);
    curve.points[2].copy(j1.current.lerped);
    curve.points[3].copy(fixed.current.translation());
    band.current.geometry.setPoints(curve.getPoints(32));
    ang.copy(card.current.angvel());
    rot.copy(card.current.rotation());
    card.current.setAngvel({ x: ang.x, y: ang.y - rot.y * 0.25, z: ang.z });
  });

  const seg = { canSleep: true, colliders: false as const, angularDamping: 4, linearDamping: 4 };
  const release = (e: any) => { e.target.releasePointerCapture?.(e.pointerId); drag(null); };

  return (
    <>
      <group position={[x, 4, 0]}>
        <RigidBody ref={fixed} {...seg} type="fixed" />
        <RigidBody position={[0.5, 0, 0]} ref={j1} {...seg}><BallCollider args={[0.1]} /></RigidBody>
        <RigidBody position={[1, 0, 0]} ref={j2} {...seg}><BallCollider args={[0.1]} /></RigidBody>
        <RigidBody position={[1.5, 0, 0]} ref={j3} {...seg}><BallCollider args={[0.1]} /></RigidBody>
        <RigidBody position={[2, 0, 0]} ref={card} {...seg} type={dragged ? "kinematicPosition" : "dynamic"}>
          <CuboidCollider args={[0.8, 1.125, 0.01]} />
          <group scale={2.25} position={[0, -1.2, -0.05]}
            onPointerOver={() => hover(true)} onPointerOut={() => hover(false)}
            onPointerUp={release} onPointerCancel={release}
            onPointerDown={(e: any) => {
              e.target.setPointerCapture(e.pointerId);
              drag(new THREE.Vector3().copy(e.point).sub(vec.copy(card.current.translation())));
            }}>
            <mesh geometry={nodes.card.geometry}>
              <meshPhysicalMaterial map={cardTex} clearcoat={0.6} clearcoatRoughness={0.2} roughness={0.75} metalness={0.05} />
            </mesh>
            <mesh geometry={nodes.clip.geometry} material={materials.metal} material-roughness={0.3} />
            <mesh geometry={nodes.clamp.geometry} material={materials.metal} />
          </group>
        </RigidBody>
      </group>
      <mesh ref={band}>
        <LineGeometry />
        <LineMaterial color="white" depthTest={false} resolution={[1000, 1000]} useMap map={strap} repeat={[-3, 1]} lineWidth={0.8} />
      </mesh>
    </>
  );
}
