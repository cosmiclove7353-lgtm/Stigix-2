"use client";
import { Icon } from "@/components/ui/Icon";
import { VIEWS } from "@/config/visualization";
import type { CameraHandle, ViewName } from "@/types/visualization";

type Props = { camera: React.RefObject<CameraHandle | null>; view: ViewName | null; onView: (v: ViewName) => void; spinning: boolean; onSpin: () => void; full: boolean; onFull: () => void; onReset: () => void; onStop: () => void; showViews: boolean };

export function ViewerControls({ camera, view, onView, spinning, onSpin, full, onFull, onReset, onStop, showViews }: Props) {
  return (
    <div className="v3-bar">
      {showViews && <div className="v3-views" role="group" aria-label="Views" data-lenis-prevent-touch>{(Object.keys(VIEWS) as ViewName[]).map((v) => <button key={v} type="button" className="v3-pill" aria-pressed={view === v} onClick={() => onView(v)}>{VIEWS[v].label}</button>)}</div>}
      <div className="v3-tools" role="group" aria-label="3D controls">
        <button type="button" onClick={onSpin} aria-pressed={spinning} aria-label="360° rotate" title={spinning ? "Pause rotation" : "360° rotate"}><Icon n={spinning ? "pause" : "orbit"} /></button>
        <button type="button" onClick={() => { onStop(); camera.current?.zoom(1); }} aria-label="Zoom in" title="Zoom in"><Icon n="plus" /></button>
        <button type="button" onClick={() => { onStop(); camera.current?.zoom(-1); }} aria-label="Zoom out" title="Zoom out"><Icon n="minus" /></button>
        <button type="button" onClick={onReset} aria-label="Reset view" title="Reset view"><Icon n="reset" /></button>
        <button type="button" data-full onClick={onFull} aria-label={full ? "Exit full screen" : "Full screen"} title={full ? "Exit full screen" : "Full screen"}><Icon n={full ? "shrink" : "expand"} /></button>
      </div>
    </div>
  );
}
