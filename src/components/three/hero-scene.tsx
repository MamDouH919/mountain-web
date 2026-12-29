"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { AdaptiveDpr, Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";

import { markCaps, markOutline } from "@/lib/mountain-mark";

type Pointer = { x: number; y: number };

/**
 * Tracks the pointer across the whole window, not just the canvas. The hero
 * text sits on top of the canvas and would otherwise swallow the events.
 * Values are normalised to [-1, 1].
 */
function useWindowPointer() {
  const pointer = useRef<Pointer>({ x: 0, y: 0 });

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  return pointer;
}

// Icon grid (512, y down) to world units (centred, y up).
const toWorld = ([x, y]: readonly [number, number]) => new THREE.Vector2((x - 256) / 100, (254 - y) / 100);

function useMarkGeometry() {
  const geometry = useMemo(() => {
    const body = new THREE.Shape(markOutline.map(toWorld));
    body.holes = markCaps.map((cap) => new THREE.Path(cap.map(toWorld)));
    const caps = markCaps.map((cap) => new THREE.Shape(cap.map(toWorld)));
    // A negative bevelOffset carves the chamfer inwards, so the silhouette
    // stays exactly the logo.
    const bevel = { bevelEnabled: true, bevelSegments: 1, bevelThickness: 0.09, bevelSize: 0.06, bevelOffset: -0.06 };
    return {
      body: new THREE.ExtrudeGeometry(body, { depth: 0.5, ...bevel }).translate(0, 0, -0.25),
      caps: new THREE.ExtrudeGeometry(caps, { depth: 0.42, bevelEnabled: false }).translate(0, 0, -0.21),
    };
  }, []);

  useEffect(
    () => () => {
      geometry.body.dispose();
      geometry.caps.dispose();
    },
    [geometry],
  );

  return geometry;
}

// Matches --brand. The disc dissolves toward its base, like a sun in haze.
const sunShader = {
  uniforms: { color: { value: new THREE.Color("#ff6a2b").convertLinearToSRGB() } },
  vertexShader: `
    varying vec2 vUv;
    void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
  `,
  fragmentShader: `
    uniform vec3 color;
    varying vec2 vUv;
    void main() { gl_FragColor = vec4(color, smoothstep(0.08, 0.62, vUv.y)); }
  `,
};

function Summit({ pointer, reducedMotion }: { pointer: React.RefObject<Pointer>; reducedMotion: boolean }) {
  const mark = useRef<THREE.Group>(null);
  const sun = useRef<THREE.Mesh>(null);
  const { body, caps } = useMarkGeometry();
  // Fit the mark to the canvas width, and never let it outgrow the height.
  const viewport = useThree((state) => state.viewport);
  const scale = Math.min(viewport.width / 6.1, viewport.height / 4.4);

  useFrame((_, rawDelta) => {
    if (!mark.current || !sun.current) return;
    const delta = Math.min(rawDelta, 0.05);
    const scroll = Math.min(window.scrollY / window.innerHeight, 1);
    const { x, y } = reducedMotion ? { x: 0, y: 0 } : pointer.current;
    const travel = reducedMotion ? 0 : scroll;

    const { rotation } = mark.current;
    rotation.y = THREE.MathUtils.damp(rotation.y, -0.32 + x * 0.3 + travel * 0.7, 3, delta);
    rotation.x = THREE.MathUtils.damp(rotation.x, 0.06 - y * 0.14, 3, delta);

    // Sunrise: up from behind the valley on load, then higher with the scroll.
    const { position } = sun.current;
    position.x = THREE.MathUtils.damp(position.x, -x * 0.18, 2, delta);
    position.y = THREE.MathUtils.damp(position.y, 0.75 + travel * 1.1, reducedMotion ? 60 : 1.5, delta);
  });

  return (
    <group scale={scale}>
      <mesh ref={sun} position={[0, -1.4, -1.6]}>
        <circleGeometry args={[1.75, 96]} />
        <shaderMaterial args={[sunShader]} transparent depthWrite={false} />
      </mesh>
      <group ref={mark} rotation={[0.06, reducedMotion ? -0.32 : -0.9, 0]}>
        <mesh geometry={body}>
          <meshStandardMaterial color="#34343a" metalness={0.6} roughness={0.38} envMapIntensity={1.3} />
        </mesh>
        <mesh geometry={caps}>
          <meshStandardMaterial color="#ffffff" roughness={0.6} emissive="#ffffff" emissiveIntensity={0.35} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Procedural studio lighting. Built from Lightformers so no HDR file is fetched
 * from a CDN at runtime. The orange strips stand in for the sun behind the
 * mark and give the metal its warm rim.
 */
function Studio() {
  return (
    <>
      <directionalLight position={[-3, 4, 5]} intensity={2.4} />
      <directionalLight position={[4, 1, -2]} intensity={5} color="#ff6a2b" />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={2.2} position={[0, 5, 1]} rotation-x={Math.PI / 2} scale={[10, 3, 1]} />
        <Lightformer form="rect" intensity={1.4} position={[-5, 1, 2]} rotation-y={Math.PI / 2} scale={[5, 3, 1]} />
        <Lightformer form="rect" intensity={3} color="#ff6a2b" position={[5, 0, 0]} rotation-y={-Math.PI / 2} scale={[6, 2, 1]} />
        <Lightformer form="rect" intensity={0.35} position={[0, 0, 7]} rotation-y={Math.PI} scale={[8, 4, 1]} />
      </Environment>
    </>
  );
}

function hasWebGL() {
  try {
    return !!document.createElement("canvas").getContext("webgl2");
  } catch {
    return false;
  }
}

export default function HeroScene({
  reducedMotion = false,
  onReady,
}: {
  reducedMotion?: boolean;
  onReady?: () => void;
}) {
  const pointer = useWindowPointer();
  const wrapper = useRef<HTMLDivElement>(null);
  // Without WebGL the hero keeps its flat SVG mark instead.
  const [supported] = useState(hasWebGL);
  // Stop rendering once the hero scrolls away, so the GPU is free for the rest
  // of the page. Mobile browsers otherwise drop layers and paint them black.
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = wrapper.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={wrapper} className="size-full">
      {supported && (
        <Canvas
          camera={{ position: [0, 0, 5.2], fov: 40 }}
          dpr={[1, 1.75]}
          frameloop={inView ? "always" : "never"}
          gl={{ antialias: true, alpha: true }}
          onCreated={() => onReady?.()}
          aria-hidden
        >
          <Studio />
          <Summit pointer={pointer} reducedMotion={reducedMotion} />
          <AdaptiveDpr pixelated={false} />
        </Canvas>
      )}
    </div>
  );
}
