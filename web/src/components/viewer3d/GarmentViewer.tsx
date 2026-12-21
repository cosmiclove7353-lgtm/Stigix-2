"use client";
import { GarmentAssets } from "./GarmentAssets";
import { OrbitControls } from "@react-three/drei";
import { Canvas, useThree } from "@react-three/fiber";
import { Component, Suspense, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Box3, NeutralToneMapping, Vector3, type Group } from "three";
import { GarmentModel } from "./GarmentModel";
import { ModelLoadingState } from "./ModelLoadingState";
import { visualizationFor } from "@/config/visualization";
import { palette } from "@/components/products/BuyBox";
import type { Product } from "@/types/catalog";
import type { GarmentVisualization } from "@/types/visualization";

class Guard extends Component<{ onFail: () => void; children: ReactNode }, { bad: boolean }> {
  state = { bad: false };
  static getDerivedStateFromError() { return { bad: true }; }
  componentDidCatch() { this.props.onFail(); }
  render() { return this.state.bad ? null : this.props.children; }
}
/** Tells the page the garment has mounted, which is when loading ends. */
function Ready({ on }: { on: () => void }) { useEffect(on, [on]); return null; }


function Outfit({ model, colour }: { model: GarmentVisualization; colour: string }) {
  const group = useRef<Group>(null);
  const { camera, size, invalidate } = useThree();
  useLayoutEffect(() => {
    const root = group.current!;
    root.position.set(0, 0, 0);
    const bounds = new Box3().setFromObject(root, true);
    root.position.copy(bounds.getCenter(new Vector3())).negate();
    const { x, y, z } = bounds.getSize(new Vector3());
    // Fit the swept width, including the peak of a cap when turned sideways.
    const diameter = Math.hypot(x, z);
    Object.assign(camera, { zoom: 0.83 * Math.min(size.width / diameter, size.height / (y + diameter * 0.09)) });
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, size, invalidate, model]);
  const [top, bottom] = model.parts;
  const dye = palette.find(c => c.name === colour)?.hex;
  return <group ref={group}>
    <GarmentModel part={top} fabric={model.fabric} y={0} dye={dye} variants={model.colourVariants} colour={colour} />
    {bottom && <GarmentModel part={bottom} fabric={model.fabric} dye={dye} y={-top.size[1] / 2 - bottom.size[1] / 2 + (bottom.worn?.tuck ?? 0)} />}
  </group>;
}

export default function GarmentViewer({ p, colour, onFail }: { p: Product; colour: string; onFail: () => void }) {
  const [model] = useState(() => visualizationFor(p)!);
  const [done, setDone] = useState(false);
  const [progress, setProgress] = useState(0);
  const controls = useRef<React.ComponentRef<typeof OrbitControls>>(null);
  const polar = Math.PI / 2 - 0.075;
  return <div className="v3">
    <div className="v3-stage" tabIndex={0} role="application" aria-label={`3D model of ${p.name}. Left and right arrows rotate.`}
      onKeyDown={e => {
        const c = controls.current;
        if (!c || !["ArrowLeft", "ArrowRight"].includes(e.key)) return;
        e.preventDefault();
        c.setAzimuthalAngle(c.getAzimuthalAngle() + (e.key === "ArrowLeft" ? 1 : -1) * Math.PI / 12);
      }}>
      <Guard onFail={onFail}>
        <Canvas orthographic frameloop="demand" dpr={[1, 2]} camera={{ position: [0, 0.225, 3], near: 0.01, far: 10 }}
          gl={{ antialias: true, alpha: true, toneMapping: NeutralToneMapping }}>
          <GarmentAssets model={model} onFail={onFail} onProgress={setProgress}>
            <hemisphereLight intensity={1.24} color="#ffffff" groundColor="#e0e1e4" />
            <directionalLight position={[-3, 4, 4]} intensity={2.45} />
            <directionalLight position={[4, 1, -3]} intensity={1.85} />
            <directionalLight position={[2, 0, 4]} intensity={0.6} />
            <OrbitControls ref={controls} enablePan={false} enableZoom={false} minPolarAngle={polar} maxPolarAngle={polar}
              enableDamping dampingFactor={0.14} rotateSpeed={0.85} />
            <Suspense fallback={null}>
              <Outfit model={model} colour={colour} />
              <Ready on={() => setDone(true)} />
            </Suspense>
          </GarmentAssets>
        </Canvas>
      </Guard>
    </div>
    <p className="v3-hint">Drag to rotate 360&deg;</p>
    <ModelLoadingState preview={model.preview} progress={progress} done={done} />
  </div>;
}
