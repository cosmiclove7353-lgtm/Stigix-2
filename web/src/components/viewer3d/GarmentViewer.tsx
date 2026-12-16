"use client";
import { ContactShadows, Environment, Lightformer, useProgress } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { Component, Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { NeutralToneMapping, type Group } from "three";
import { CameraController } from "@/components/viewer3d/CameraController";
import { FabricInspection } from "@/components/viewer3d/FabricInspection";
import { FullscreenViewer } from "@/components/viewer3d/FullscreenViewer";
import { GarmentModel } from "@/components/viewer3d/GarmentModel";
import { Hotspots, SpotTracker } from "@/components/viewer3d/Hotspots";
import { ModelLoadingState } from "@/components/viewer3d/ModelLoadingState";
import { ViewerControls } from "@/components/viewer3d/ViewerControls";
import { visualizationFor, VIEWER } from "@/config/visualization";
import type { Product } from "@/types/catalog";
import type { CameraHandle, GarmentPart, ViewName } from "@/types/visualization";

class Guard extends Component<{ onFail: () => void; children: ReactNode }, { bad: boolean }> {
  state = { bad: false };
  static getDerivedStateFromError() { return { bad: true }; }
  componentDidCatch() { this.props.onFail(); }
  render() { return this.state.bad ? null : this.props.children; }
}
/** Tells the page the garment has mounted, which is when loading ends. */
function Ready({ on }: { on: () => void }) { useEffect(on, [on]); return null; }

/** Height of a kit as worn: the bottom starts inside the top's hem. */
const box = (parts: GarmentPart[]): [number, number, number] => [Math.max(...parts.map((q) => q.size[0])), parts.reduce((s, q) => s + q.size[1], 0) - (parts.length > 1 ? (parts[1].worn?.tuck ?? 0) : 0), Math.max(...parts.map((q) => q.size[2]))];

/** The interactive garment. Loaded only when someone opens a 3D view; draws only while it is on screen. */
export default function GarmentViewer({ p, mode, onFail, onInspect }: { p: Product; mode: "view" | "fabric"; onFail: () => void; onInspect?: () => void }) {
  const [model] = useState(() => visualizationFor(p)!);
  const [calm] = useState(() => matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [show, setShow] = useState<"all" | "top" | "bottom">("all");
  const [variant, setVariant] = useState(0);
  const [view, setView] = useState<ViewName | null>(model.defaultView);
  const [detail, setDetail] = useState("surface");
  const [spin, setSpin] = useState(model.autoRotate && !calm);
  const [full, setFull] = useState(false);
  const [awake, setAwake] = useState(false);
  const [done, setDone] = useState(false);
  const [onScreen, setOnScreen] = useState(true);
  const [hint, setHint] = useState(true);
  const camera = useRef<CameraHandle>(null);
  const wanted = useRef("surface");
  const garment = useRef<Group>(null);
  const spots = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const progress = useProgress((s) => s.progress);
  const parts = model.parts.filter((q) => show === "all" || q.role === show);
  const size = box(parts);

  useEffect(() => {
    let seen = true;
    const update = () => setOnScreen(seen && !document.hidden);
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; update(); }, { rootMargin: "80px" });
    io.observe(stage.current!); document.addEventListener("visibilitychange", update);
    return () => { io.disconnect(); document.removeEventListener("visibilitychange", update); };
  }, []);
  useEffect(() => {
    if (!done) return;
    if (mode === "fabric") camera.current?.detail(wanted.current); else camera.current?.reset();
  }, [mode, done]);

  const spinning = spin && mode === "view" && done;
  const grab = () => { setSpin(false); setHint(false); setView(null); };
  const pick = (v: ViewName) => { setSpin(false); setHint(false); setView(v); camera.current?.view(v); };
  const inspect = (id: string) => { wanted.current = id; setDetail(id); camera.current?.detail(id); };
  // a marker opens the fabric tab where there is one, otherwise it just moves the camera
  const spot = (id: string) => { grab(); inspect(id); onInspect?.(); };
  const reset = () => { setView(model.defaultView); if (mode === "fabric") inspect("surface"); else camera.current?.reset(); };
  const keys = (e: React.KeyboardEvent) => {
    const c = camera.current; if (!c || e.target !== e.currentTarget) return;
    const act: Record<string, () => void> = { ArrowLeft: () => c.turn(-15, 0), ArrowRight: () => c.turn(15, 0), ArrowUp: () => c.turn(0, -10), ArrowDown: () => c.turn(0, 10), "+": () => c.zoom(1), "=": () => c.zoom(1), "-": () => c.zoom(-1), "0": reset };
    if (act[e.key]) { e.preventDefault(); grab(); act[e.key](); }
  };
  return (
    <FullscreenViewer full={full} onExit={() => setFull(false)} label={`${p.name} in 3D`}>
      <div ref={stage} className="v3-stage" tabIndex={0} role="application" aria-label={`3D model of ${p.name}. Arrow keys turn it, plus and minus zoom, zero resets.`} onKeyDown={keys} onPointerDown={() => { setAwake(true); setHint(false); }} onPointerLeave={(e) => { if (e.pointerType === "mouse" && !full) setAwake(false); }} onContextMenu={(e) => e.preventDefault()}>
        <Guard onFail={onFail}>
          <Canvas frameloop={!onScreen ? "never" : spinning ? "always" : "demand"} dpr={[1, 2]} camera={{ fov: VIEWER.fov, near: 0.02, far: 12, position: [0, 0, 3] }} gl={{ antialias: true, alpha: true, toneMapping: NeutralToneMapping, toneMappingExposure: 1.04 }}
            onCreated={({ gl }) => gl.domElement.addEventListener("webglcontextlost", onFail, { once: true })}>
            <Suspense fallback={null}>
              <group ref={garment}>{parts.map((q, i) => <GarmentModel key={q.role} part={q} fabric={model.fabric} y={(i ? -1 : 1) * (size[1] - q.size[1]) / 2} worn={show === "all"} texture={model.colourVariants[variant]?.texture} />)}</group>
              <SpotTracker key={`spots-${show}`} box={spots} details={model.details} part={parts[0]} centre={(size[1] - parts[0].size[1]) / 2} garment={garment} />
              <Environment resolution={128} frames={1} environmentIntensity={0.85}>
                <color attach="background" args={["#d9d9d7"]} />
                <Lightformer form="rect" intensity={3.2} position={[-3, 2.6, 3]} scale={[3, 4, 1]} target={[0, 0, 0]} />
                <Lightformer form="rect" intensity={1.6} position={[4, 0.6, 2]} scale={[2, 5, 1]} target={[0, 0, 0]} />
                <Lightformer form="rect" intensity={2.4} position={[0, 2, -4]} scale={[5, 2, 1]} target={[0, 0, 0]} />
                <Lightformer form="rect" intensity={1.1} position={[0, 5, 0]} scale={[6, 6, 1]} target={[0, 0, 0]} />
              </Environment>
              <directionalLight position={[-2.2, 2.8, 3]} intensity={1.15} />
              <directionalLight position={[2.6, 1, -2.4]} intensity={0.7} />
              <ContactShadows key={show} frames={1} position={[0, -size[1] / 2 - 0.03, 0]} scale={1.8} far={0.5} blur={2.6} opacity={0.42} resolution={256} />
              <CameraController key={show} ref={camera} model={model} garment={garment} size={size} wheel={awake || full} spinning={spinning} calm={calm} onGrab={grab} />
              <Ready on={() => setDone(true)} />
            </Suspense>
          </Canvas>
        </Guard>
        <Hotspots ref={spots} active={mode === "view" && !spinning && done} details={model.details} onPick={spot} />
      </div>
      <ModelLoadingState preview={model.preview} progress={progress} done={done} />
      {model.colourVariants.length > 0 && <div className="v3-parts" role="group" aria-label="Color">{model.colourVariants.map((c, i) => <button key={c.name} type="button" className="v3-pill" aria-pressed={variant === i} onClick={() => setVariant(i)}>{c.name}</button>)}</div>}
      {model.parts.length > 1 && <div className="v3-parts" role="group" aria-label="Show">{(["all", "top", "bottom"] as const).map((s) => <button key={s} type="button" className="v3-pill" aria-pressed={show === s} onClick={() => { setShow(s); setView(model.defaultView); if (mode === "fabric") setTimeout(() => camera.current?.detail(detail), 60); }}>{{ all: "Full outfit", top: "Top", bottom: p.type.includes("pant") || p.type === "Track suit" || p.type === "Hoody" ? "Pant" : p.type.includes("skirt") ? "Skirt" : "Short" }[s]}</button>)}</div>}
      <div className="v3-foot">
        <p className={`v3-hint ${hint && done && mode === "view" ? "" : "is-off"}`}>Drag to explore. Zoom to discover the details.</p>
        {mode === "fabric" && <FabricInspection model={model} at={detail} onPick={inspect} />}
        <ViewerControls camera={camera} view={view} onView={pick} spinning={spinning} onSpin={() => { setHint(false); setView(null); setSpin(!spin); }} full={full} onFull={() => setFull(!full)} onReset={reset} onStop={grab} showViews={mode === "view"} />
      </div>
    </FullscreenViewer>
  );
}
