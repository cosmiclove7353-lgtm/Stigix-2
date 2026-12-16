"use client";
import { Btn } from "@/components/ui/Button";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return <div className="wrap util"><h1>This page didn&apos;t load</h1><p>Try again. If it keeps happening, contact STIGIX and say which page you were on.</p><div className="btns"><Btn onClick={reset}>Try again</Btn><Btn href="/contact/" kind="line">Contact</Btn></div></div>;
}
