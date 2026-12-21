"use client";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { GarmentAssets } from "./GarmentAssets";
import { Suspense, useEffect, useMemo } from "react";
import { MathUtils, NeutralToneMapping, Vector3 } from "three";
import { GarmentModel } from "@/components/viewer3d/GarmentModel";
import { visualizationFor } from "@/config/visualization";
import type { Product } from "@/types/catalog";

/** Where the camera stands at each step: degrees round, degrees up, distance, and the height it looks at. */
const SHOTS = [[-28, 4, 3.3, 0], [22, 26, 1.15, 0.36], [14, 6, 0.46, 0.2], [160, 6, 2.7, 0.05]];
const look = new Vector3();

function Rig({ progress }: { progress: React.RefObject<number> }) {
  const wake = useThree((s) => s.invalidate);
  useEffect(() => { const t = () => wake(); addEventListener("scroll", t, { passive: true }); return () => removeEventListener("scroll", t); }, [wake]);
  useFrame(({ camera, size }) => {
    const t = MathUtils.clamp(progress.current, 0, 1) * (SHOTS.length - 1), i = Math.min(SHOTS.length - 2, Math.floor(t)), k = MathUtils.smootherstep(t - i, 0.25, 1);
    const [a, e, d, y] = SHOTS[i].map((v, j) => MathUtils.lerp(v, SHOTS[i + 1][j], k)), far = d * (size.width < size.height ? 1.35 : 1), A = MathUtils.degToRad(a + (progress.current - 0.5) * 14), E = MathUtils.degToRad(e);
    camera.position.set(Math.sin(A) * Math.cos(E) * far, y + Math.sin(E) * far, Math.cos(A) * Math.cos(E) * far);
    camera.lookAt(look.set(0, y, 0));
  });
  return null;
}
/** The complete outfit, moved only by scrolling. It draws when the page moves and rests otherwise. */
export default function ScrollGarment({ p, progress, onReady, onFail }: { p: Product; progress: React.RefObject<number>; onReady: () => void; onFail: () => void }) {
  const model = useMemo(() => visualizationFor(p)!, [p]), [top, low] = model.parts, h = top.size[1] + low.size[1] - (low.worn?.tuck ?? 0);
  return (
    <Canvas frameloop="demand" dpr={[1, 1.75]} camera={{ fov: 28, near: 0.02, far: 12, position: [-1.5, 0.2, 3] }} gl={{ antialias: true, alpha: true, toneMapping: NeutralToneMapping, toneMappingExposure: 1.06 }}>
      <GarmentAssets model={model} onFail={onFail}>
        <Suspense fallback={null}>
          <GarmentModel part={top} fabric={model.fabric} y={(h - top.size[1]) / 2} />
          <GarmentModel part={low} fabric={model.fabric} y={-(h - low.size[1]) / 2} />
          <Environment resolution={128} frames={1} environmentIntensity={0.8}>
            <color attach="background" args={["#8d8d8c"]} />
            <Lightformer intensity={3.4} position={[-3, 2.4, 3]} scale={[2.4, 4, 1]} target={[0, 0, 0]} />
            <Lightformer intensity={2.6} position={[4, 1, -2]} scale={[1.6, 5, 1]} target={[0, 0, 0]} />
            <Lightformer intensity={1.2} position={[0, 5, 0]} scale={[6, 6, 1]} target={[0, 0, 0]} />
          </Environment>
          <directionalLight position={[-2.2, 2.6, 3]} intensity={1.3} /><directionalLight position={[2.8, 1.2, -2.6]} intensity={1.6} />
          <ContactShadows frames={1} position={[0, -h / 2 - 0.02, 0]} scale={2} far={0.5} blur={2.6} opacity={0.6} resolution={256} />
          <Rig progress={progress} /><Ready on={onReady} />
        </Suspense>
      </GarmentAssets>
    </Canvas>
  );
}
function Ready({ on }: { on: () => void }) { useEffect(on, [on]); return null; }
