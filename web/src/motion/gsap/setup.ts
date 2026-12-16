"use client";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { Flip } from "gsap/Flip";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/** The only place GSAP plugins are registered. Import gsap from here, never from the package. */
gsap.registerPlugin(useGSAP, ScrollTrigger, Flip);
ScrollTrigger.config({ ignoreMobileResize: true });
export { gsap, ScrollTrigger, Flip, useGSAP };
