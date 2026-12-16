import type { ReactNode } from "react";

const P: Record<string, ReactNode> = {
  search: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></>,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21c.8-4.2 4-6 8-6s7.200 1.800 8 6" /></>,
  heart: <path d="M12 20.500S3.500 15.600 3.500 9.400A4.700 4.700 0 0 1 12 6.700a4.700 4.700 0 0 1 8.500 2.700c0 6.200-8.500 11.100-8.500 11.100Z" />,
  bag: <path d="M5 8h14l1 13H4L5 8Zm3.500 3V7a3.500 3.500 0 0 1 7 0v4" />,
  close: <path d="m5 5 14 14M19 5 5 19" />, menu: <path d="M3 8h18M3 16h18" />,
  arrow: <path d="M4 12h16m-6-6 6 6-6 6" />, left: <path d="M20 12H4m6-6-6 6 6 6" />, plus: <path d="M12 5v14M5 12h14" />, minus: <path d="M5 12h14" />,
  eye: <><path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12Z" /><circle cx="12" cy="12" r="2.800" /></>,
  chevron: <path d="m6 9 6 6 6-6" />, check: <path d="m5 12.500 4.500 4.500L19 7.500" />, filter: <path d="M3 7h18M6 12h12M10 17h4" />,
  cube: <path d="M12 3 4 7.500v9L12 21l8-4.500v-9L12 3Zm0 9v9m0-9 8-4.500M12 12 4 7.500" />, play: <path d="M7 5v14l12-7L7 5Z" />, pause: <path d="M8 5v14M16 5v14" />,
  orbit: <><path d="M20.500 12c0 1.900-3.800 3.500-8.500 3.500S3.500 13.900 3.500 12 7.300 8.500 12 8.500c2 0 3.800.3 5.300.8" /><path d="m15 6.500 2.700 2.900-3.300 2.200" /></>, reset: <path d="M4.500 5v5h5M5 10a7.500 7.500 0 1 1-.3 4.500" />,
  expand: <path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" />, shrink: <path d="M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5" />,
};
export const Icon = ({ n, className = "" }: { n: keyof typeof P; className?: string }) => (
  <svg viewBox="0 0 24 24" className={`icon ${className}`} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" aria-hidden="true">{P[n]}</svg>
);
