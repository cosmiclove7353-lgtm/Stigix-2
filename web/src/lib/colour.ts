import { COLOURS } from "@/constants/garments";

export const swatchHex = (n: string) => COLOURS.find((c) => c.name === n)?.hex ?? "#f5601a";
/** Black or white, whichever reads better on the given hex. */
export const readable = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.3 ? "#171717" : "#ffffff";
};
