import type { ReactNode } from "react";

/** Real field markings for each sport, used as quiet line drawings. */
const MARKS: Record<string, ReactNode> = {
  "field-hockey": <><path d="M60 600A340 340 0 0 1 400 260H600A340 340 0 0 1 940 600" /><path d="M0 600H1000M440 600V560H560V600M500 372v14" /><path strokeDasharray="10 16" d="M0 600A400 400 0 0 1 400 200H600A400 400 0 0 1 1000 600" /></>,
  cricket: <><path d="M180 60H820M180 540H820M120 130H880M120 470H880M260 20V180M740 20V180M260 420V580M740 420V580" /><path d="M470 60v-22M500 60v-22M530 60v-22M470 540v22M500 540v22M530 540v22" /></>,
  soccer: <><circle cx="500" cy="300" r="210" /><path d="M500 0V600M0 120H150V480H0M1000 120H850V480H1000" /><circle cx="500" cy="300" r="5" /></>,
  baseball: <><path d="M500 560 220 280 500 0 780 280ZM500 560 0 60M500 560 1000 60" /><circle cx="500" cy="290" r="38" /><path d="M96 156A560 560 0 0 1 904 156" /></>,
  basketball: <><path d="M340 600V250H660V600M110 600V440A390 390 0 0 1 890 440V600M430 540H570" /><circle cx="500" cy="250" r="120" /><circle cx="500" cy="515" r="22" /></>,
  "track-field": <>{[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M1000 ${40 + i * 44}H${420 + i * 0}A${260 - i * 44} ${260 - i * 44} 0 0 0 ${420} ${560 - i * 44}H1000`} />)}<path d="M700 40V260" /></>,
  performance: <>{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${100 + i * 200} 0V600`} />)}</>,
};
export function FieldMark({ sport, className = "" }: { sport: string; className?: string }) {
  return <svg className={`mark ${className}`} viewBox="0 0 1000 600" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" preserveAspectRatio="xMidYMid meet">{MARKS[sport] ?? MARKS.performance}</svg>;
}
