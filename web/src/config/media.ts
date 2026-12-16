/**
 * Central image configuration. To replace a temporary image, put the new file in public/images
 * and change `src`, `w` and `h` here (or keep the same filename). No component edits are needed.
 */
export type Media = { src: string; w: number; h: number; alt: string; focus?: string; status: "placeholder" | "final" };

export const media = {
  "hero.track": { src: "/images/campaign/hero-track-01.webp", w: 3572, h: 2012, alt: "Wet running track under dark sky, water thrown up in a long arc", status: "placeholder" },
  "hero.athlete": { src: "/images/campaign/hero-athlete-01.webp", w: 3572, h: 2012, alt: "Sprinter in full stride", status: "placeholder" },
  "sport.cricket": { src: "/images/campaign/sport-cricket-01.webp", w: 2552, h: 1500, alt: "Batter in whites finishing a drive", focus: "66% 60%", status: "placeholder" },
  "sport.soccer": { src: "/images/campaign/sport-soccer-01.webp", w: 2552, h: 1500, alt: "Soccer player alone on a floodlit field, ball ahead", focus: "70% 70%", status: "placeholder" },
  "sport.baseball": { src: "/images/campaign/sport-baseball-01.webp", w: 2880, h: 1620, alt: "Batter seen from behind at night, bat over the shoulder", focus: "76% 50%", status: "placeholder" },
  "sport.basketball": { src: "/images/campaign/sport-basketball-01.webp", w: 2880, h: 1620, alt: "Player rising to the rim under a floodlight", focus: "78% 30%", status: "placeholder" },
  "sport.field-hockey": { src: "/images/campaign/sport-field-hockey-01.webp", w: 2914, h: 1644, alt: "Field hockey player carrying the ball on her stick", focus: "62% 50%", status: "placeholder" },
  "sport.track-field": { src: "/images/campaign/sport-track-field-01.webp", w: 2914, h: 1644, alt: "Runner crossing from deep shadow into light", focus: "67% 60%", status: "placeholder" },
  "sport.performance": { src: "/images/campaign/sport-performance-01.webp", w: 2912, h: 1643, alt: "Portrait of an athlete in a black sleeveless hoody, lit from one side", focus: "58% 30%", status: "placeholder" },
  "campaign.cricket-impact": { src: "/images/campaign/campaign-cricket-impact-01.webp", w: 1523, h: 785, alt: "Cricket ball striking a bat in a burst of dust", status: "placeholder" },
  "campaign.baseball-swing": { src: "/images/campaign/campaign-baseball-swing-01.webp", w: 1523, h: 785, alt: "Batter in red alone at the plate of an empty ballpark", focus: "62% 60%", status: "placeholder" },
  "campaign.lanes": { src: "/images/campaign/campaign-lanes-01.webp", w: 1536, h: 784, alt: "Numbered lanes on a red running track", status: "placeholder" },
  "campaign.ground": { src: "/images/campaign/campaign-ground-01.webp", w: 1536, h: 784, alt: "Evening light across a mown sports field", status: "placeholder" },
  "campaign.cricket-field": { src: "/images/campaign/campaign-cricket-field-01.webp", w: 1523, h: 785, alt: "Cricketer crossing a wide open field", focus: "72% 60%", status: "placeholder" },
  "campaign.spikes": { src: "/images/campaign/performance-sprint-spikes-01.webp", w: 1523, h: 785, alt: "Sprinter on a red track, seen from behind", status: "placeholder" },
  "look.court": { src: "/images/campaign/lookbook-court-01.webp", w: 578, h: 780, alt: "Player dribbling two basketballs on an outdoor court", status: "placeholder" },
  "look.dunk": { src: "/images/campaign/lookbook-dunk-01.webp", w: 451, h: 780, alt: "Player at full stretch beneath the hoop", status: "placeholder" },
  "look.hockey-strike": { src: "/images/campaign/lookbook-hockey-strike-01.webp", w: 631, h: 560, alt: "Field hockey player bending into a strike", status: "placeholder" },
  "look.straight-drive": { src: "/images/campaign/lookbook-straight-drive-01.webp", w: 1172, h: 780, alt: "Batter in whites playing a straight drive", status: "placeholder" },
  "look.track-turn": { src: "/images/campaign/lookbook-track-turn-01.webp", w: 519, h: 780, alt: "Runner leaning into the bend", status: "placeholder" },
  "look.first-touch": { src: "/images/campaign/lookbook-first-touch-01.webp", w: 850, h: 785, alt: "Soccer player watching the ball onto his chest", status: "placeholder" },
  "look.evening-net": { src: "/images/campaign/lookbook-evening-net-01.webp", w: 518, h: 670, alt: "Batter swinging through the line in a park game", status: "placeholder" },
  "look.night-court": { src: "/images/campaign/lookbook-night-court-01.webp", w: 1527, h: 789, alt: "Basketball player crossing a court at dusk", focus: "60% 50%", status: "placeholder" },
  "fabric.seam": { src: "/images/fabric/fabric-seam-01.webp", w: 1532, h: 780, alt: "Blue edging being sewn under a machine foot", status: "placeholder" },
  "fabric.machine": { src: "/images/fabric/fabric-machine-01.webp", w: 1536, h: 784, alt: "Hand guiding cloth through a sewing machine", status: "placeholder" },
  "fabric.needle": { src: "/images/fabric/fabric-needle-01.webp", w: 1536, h: 784, alt: "Sewing machine needle against a pale background", status: "placeholder" },
  "fabric.weave-white": { src: "/images/fabric/fabric-weave-white-01.webp", w: 1536, h: 784, alt: "White woven cloth, close up", status: "placeholder" },
  "fabric.weave-red": { src: "/images/fabric/fabric-weave-red-01.webp", w: 1536, h: 784, alt: "Deep red woven cloth, close up", status: "placeholder" },
  "fabric.sublimated": { src: "/images/fabric/fabric-sublimated-01.webp", w: 2000, h: 1030, alt: "Three STIGIX sublimated shirts with graphics running across the whole garment", focus: "60% 50%", status: "placeholder" },
} satisfies Record<string, Media>;

export type MediaId = keyof typeof media;
export const getMedia = (id: string): Media => (media as Record<string, Media>)[id];
