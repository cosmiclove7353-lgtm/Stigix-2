"use client";
import { CameraControls, CameraControlsImpl } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useCallback, useEffect, useImperativeHandle, useRef, type Ref } from "react";
import { Box3, MathUtils, Raycaster, Vector3, type Group, type PerspectiveCamera } from "three";
import { VIEWER, VIEWS } from "@/config/visualization";
import type { CameraHandle, GarmentVisualization, ViewName } from "@/types/visualization";

const { ACTION } = CameraControlsImpl;
const rad = MathUtils.degToRad;
type Props = { ref: Ref<CameraHandle>; model: GarmentVisualization; garment: React.RefObject<Group | null>; size: [number, number, number]; wheel: boolean; spinning: boolean; calm: boolean; onGrab: () => void };

/** Orbit, inertia, limits and eased moves. Remounted when the visible garment changes, so framing follows it. */
export function CameraController({ ref, model, garment, size, wheel, spinning, calm, onGrab }: Props) {
  const ctl = useRef<CameraControls>(null);
  const spot = useRef(false);
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const wake = useThree((s) => s.invalidate); // the scene draws on demand, so every move asks for a frame
  const aspect = useThree((s) => s.size.width / s.size.height);
  const [w, h, d] = size;
  const t = Math.tan(rad(VIEWER.fov) / 2);
  const fit = Math.max(h / 2 / t, w / 2 / (t * aspect)) * 1.17 + d / 2;

  const go = useCallback((azimuth: number, polar: number, distance: number, at: Vector3, smooth: boolean) => {
    const c = ctl.current; if (!c) return;
    // take the short way round
    const now = c.azimuthAngle, next = now + MathUtils.euclideanModulo(rad(azimuth) - now + Math.PI, Math.PI * 2) - Math.PI;
    c.rotateTo(next, rad(polar), smooth); c.dollyTo(distance, smooth); c.moveTo(at.x, at.y, at.z, smooth); c.setFocalOffset(0, spot.current ? 0 : distance * 0.014, 0, smooth); wake();
  }, [wake]);
  const view = useCallback((v: ViewName, smooth = true) => {
    const c = ctl.current; if (!c) return;
    spot.current = false; c.minDistance = model.zoom.min; c.maxDistance = fit * model.zoom.maxFit;
    go(VIEWS[v].azimuth, VIEWS[v].polar, fit * VIEWS[v].fit, new Vector3(), smooth && !calm);
  }, [calm, fit, go, model]);

  useImperativeHandle(ref, () => ({
    view, reset: () => view(model.defaultView),
    zoom: (dir) => { const c = ctl.current; if (c) c.dollyTo(MathUtils.clamp(c.distance * (dir > 0 ? 0.72 : 1.38), c.minDistance, c.maxDistance), !calm); wake(); },
    turn: (a, p) => { ctl.current?.rotate(rad(a), rad(p), !calm); wake(); },
    detail: (id) => {
      const c = ctl.current, p = model.details.find((q) => q.id === id), g = garment.current; if (!c || !p || !g) return;
      // close-ups use the first garment shown; a ray finds the cloth under the point
      const b = new Box3().setFromObject(g.children[0]), s = b.getSize(new Vector3());
      const at = new Vector3(b.min.x + s.x * p.x, b.max.y - s.y * p.y, 0);
      if (p.touch) { const hit = new Raycaster(new Vector3(at.x, at.y, 3), new Vector3(0, 0, -1)).intersectObject(g, true)[0]; if (hit) at.copy(hit.point); }
      spot.current = true; c.minDistance = VIEWER.minDetailDistance; c.maxDistance = fit * model.zoom.maxFit;
      go(p.azimuth, p.polar, Math.min(p.distance, fit), at, !calm);
    },
  }), [view, model, calm, fit, garment, go, wake]);

  // first frame: arrive from the side, or sit still when motion is reduced
  const ready = useRef(false);
  useEffect(() => {
    const c = ctl.current; if (!c) return;
    if (ready.current) { if (!spot.current) view(model.defaultView); return; }
    ready.current = true;
    if (!calm) { c.rotateTo(rad(-70), rad(70), false); c.dollyTo(fit * 1.35, false); }
    c.setBoundary(new Box3(new Vector3(-w / 2, -h / 2, -d / 2), new Vector3(w / 2, h / 2, d / 2)));
    view(model.defaultView);
  }, [calm, d, fit, h, model, view, w]);
  useFrame((_, dt) => { if (spinning && ctl.current) ctl.current.azimuthAngle += Math.min(dt, 0.05) * VIEWER.autoRotateSpeed; });

  return <CameraControls ref={ctl} camera={camera} makeDefault smoothTime={0.42} draggingSmoothTime={0.16} minPolarAngle={0.12} maxPolarAngle={Math.PI - 0.2} minDistance={model.zoom.min} maxDistance={fit * model.zoom.maxFit} dollySpeed={0.6} dollyToCursor onStart={onGrab}
    mouseButtons={{ left: ACTION.ROTATE, right: ACTION.TRUCK, middle: ACTION.DOLLY, wheel: wheel ? ACTION.DOLLY : ACTION.NONE }}
    touches={{ one: ACTION.TOUCH_ROTATE, two: ACTION.TOUCH_DOLLY_TRUCK, three: ACTION.NONE }} />;
}
