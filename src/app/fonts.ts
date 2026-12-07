import { Cinzel, Cormorant_Garamond, Figtree } from "next/font/google";

export const display = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--nf-display",
  display: "swap",
});

export const caps = Cinzel({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--nf-caps",
  display: "swap",
});

export const sans = Figtree({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--nf-sans",
  display: "swap",
});

/** Font stacks for drawing text into canvas textures. */
export const CANVAS_FONTS = {
  display: display.style.fontFamily,
  caps: caps.style.fontFamily,
};
