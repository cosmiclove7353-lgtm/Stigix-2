"use client";
import { useSyncExternalStore } from "react";

/** Overlay state: one drawer or dialog at a time. */
export type Overlay = null | "bag" | "search" | "menu" | { quick: string; spin?: boolean };
let overlay: Overlay = null;
const osubs = new Set<() => void>();
export const openOverlay = (o: Overlay) => { overlay = o; osubs.forEach((f) => f()); };
export const useOverlay = () => useSyncExternalStore((f) => { osubs.add(f); return () => osubs.delete(f); }, () => overlay, () => null);
