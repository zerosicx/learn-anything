import { Inter, JetBrains_Mono } from "next/font/google";

/*
  Minimal self-hosted font placeholders for the scaffold. A neutral sans for UI
  and a mono for code. Swap these for the final type choices in one place once
  the polish-research direction lands; the rest of the app reads them through
  the `--font-sans` / `--font-mono` theme tokens.
*/
export const sans = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});
