import type { Metadata } from "next";
import { GarmentStage } from "@/components/homepage/GarmentStage";
import { Hero } from "@/components/homepage/Hero";
import { Legacy } from "@/components/homepage/Legacy";
import { Range } from "@/components/homepage/Range";
import { Signature } from "@/components/homepage/Signature";
import { SportsIndex } from "@/components/homepage/SportsIndex";
import { Statement } from "@/components/homepage/Statement";
import { TeamStudio } from "@/components/homepage/TeamStudio";
import { Cta } from "@/components/layout/ContactBand";

export const metadata: Metadata = { alternates: { canonical: "/" } };
export default function Home() {
  return <><Hero /><Statement /><SportsIndex /><Signature /><GarmentStage /><Range /><TeamStudio /><Legacy /><Cta /></>;
}
