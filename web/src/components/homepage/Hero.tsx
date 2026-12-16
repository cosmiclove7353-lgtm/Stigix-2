"use client";
import { useRef } from "react";
import { Logo } from "@/components/layout/Logo";
import { Btn } from "@/components/ui/Button";
import { Pic } from "@/components/ui/Picture";
import { campaign } from "@/config/site";
import { gsap, useGSAP } from "@/motion/gsap/setup";
import { MQ } from "@/motion/presets/media";

/** Three depths: wet track, wordmark, athlete. On scroll they separate, then black lanes rise and hand over to the next section. */
export function Hero() {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add(MQ.any, () => {
      const tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: root.current, start: "top top", end: "bottom bottom", scrub: true } });
      tl.fromTo(".hero-track", { scale: 1.02 }, { scale: 1.16, duration: 1 }, 0)
        .fromTo(".hero-word", { xPercent: 0 }, { xPercent: -34, duration: 1 }, 0)
        .fromTo(".hero-ath", { scale: 1.02, xPercent: 0 }, { scale: 1.42, xPercent: 5, duration: 1 }, 0)
        .to(".hero-head", { yPercent: -40, autoAlpha: 0, duration: 0.3 }, 0.06)
        .to(".hero-side", { yPercent: -70, autoAlpha: 0, duration: 0.22 }, 0.04)
        .fromTo(".hero-rule", { scaleY: 0.18 }, { scaleY: 1, duration: 0.6 }, 0)
        .fromTo(".hero-shut", { "--p": 0 }, { "--p": 1, duration: 0.4 }, 0.6);
    });
  }, { scope: root });
  return (
    <section ref={root} className="hero" aria-label="STIGIX">
      <div className="hero-stage">
        <div className="hero-open lanes">
          <div className="hero-track"><Pic id="hero.track" priority alt="" /></div>
          <div className="hero-word" aria-hidden="true"><Logo title="" split /></div>
          <div className="hero-ath"><div><Pic id="hero.athlete" priority /></div></div>
        </div>
        <i className="hero-rule" aria-hidden="true" />
        <h1 className="hero-head wrap">{campaign.hero.map((l, i) => <span className="ln" key={l} style={{ "--i": i } as React.CSSProperties}><span>{l} </span></span>)}</h1>
        <div className="hero-side wrap"><div><p>{campaign.heroSub}</p><div className="btns"><Btn href="/shop/">Shop the collection</Btn><Btn href="/teamwear/design/" kind="line">Design your kit</Btn></div></div></div>
        <div className="hero-shut lanes-up" aria-hidden="true" />
      </div>
    </section>
  );
}
