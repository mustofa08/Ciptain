import { Cormorant_Garamond, Fraunces, Marcellus, Pinyon_Script } from "next/font/google";

const pinyon = Pinyon_Script({
  weight: "400",
  subsets: ["latin"],
  variable: "--f-pinyon",
  preload: false,
});
const cormorant = Cormorant_Garamond({
  weight: ["500", "600"],
  subsets: ["latin"],
  variable: "--f-cormorant",
  preload: false,
});
const fraunces = Fraunces({ subsets: ["latin"], variable: "--f-fraunces", preload: false });
const marcellus = Marcellus({
  weight: "400",
  subsets: ["latin"],
  variable: "--f-marcellus",
  preload: false,
});

export const fontClass = [pinyon, cormorant, fraunces, marcellus].map((f) => f.variable).join(" ");
