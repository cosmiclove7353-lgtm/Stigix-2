"use client";
import { useSyncExternalStore } from "react";
import type { BagItem, Profile, SentRequest } from "@/types/commerce";

type State = { bag: BagItem[]; wish: string[]; recent: string[]; profile: Profile; requests: SentRequest[] };

const KEY = "stigix.v1";
const empty: State = { bag: [], wish: [], recent: [], profile: { name: "", email: "", phone: "", team: "" }, requests: [] };
let state: State = empty;
let loaded = false;
const subs = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try { state = { ...empty, ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch { /* storage blocked: stay in memory */ }
  window.addEventListener("storage", (e) => {
    if (e.key !== KEY || !e.newValue) return;
    try { state = { ...empty, ...JSON.parse(e.newValue) }; subs.forEach((f) => f()); } catch { /* ignore bad data */ }
  });
}
function set(patch: Partial<State>) {
  load();
  state = { ...state, ...patch };
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage blocked: stay in memory */ }
  subs.forEach((f) => f());
}
export function useStore<T>(pick: (s: State) => T): T {
  return useSyncExternalStore(
    (f) => { load(); subs.add(f); queueMicrotask(f); return () => subs.delete(f); },
    () => pick(state),
    () => pick(empty),
  );
}
const clampQty = (n: number) => Math.min(9999, Math.max(1, Math.round(n) || 1));
export const actions = {
  add(item: Omit<BagItem, "id">) {
    load();
    const id = item.kit ? `kit-${Date.now()}` : [item.slug, item.size, item.colour].join("|");
    const hit = state.bag.find((b) => b.id === id);
    set({ bag: hit ? state.bag.map((b) => (b.id === id ? { ...b, qty: clampQty(b.qty + item.qty) } : b)) : [...state.bag, { ...item, qty: clampQty(item.qty), id }] });
  },
  qty: (id: string, n: number) => set({ bag: state.bag.map((b) => (b.id === id ? { ...b, qty: clampQty(n) } : b)) }),
  remove: (id: string) => set({ bag: state.bag.filter((b) => b.id !== id) }),
  clear: () => set({ bag: [] }),
  wish(slug: string) { load(); set({ wish: state.wish.includes(slug) ? state.wish.filter((s) => s !== slug) : [slug, ...state.wish] }); },
  seen(slug: string) { load(); set({ recent: [slug, ...state.recent.filter((s) => s !== slug)].slice(0, 9) }); },
  profile: (p: Profile) => set({ profile: p }),
  sent: (r: SentRequest) => set({ requests: [r, ...state.requests].slice(0, 50) }),
  forget: () => set(empty),
};
