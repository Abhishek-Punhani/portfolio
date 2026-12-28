import type { Metadata, Viewport } from "next";
import { MotionConfig } from "motion/react";
import "@fontsource/chakra-petch/latin-500.css";
import "@fontsource/chakra-petch/latin-600.css";
import "@fontsource-variable/hanken-grotesk/index.css";
import "@fontsource/kalam/latin-400.css";
import "@fontsource/kalam/latin-700.css";
import "@fontsource/kalam/devanagari-700.css";
import "@fontsource/commit-mono/400.css";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://punhani.site"),
  title: "Abhishek Punhani",
  description: "Student at IIT (BHU) and open-source contributor. I build tools like onceenv, sshlink and Lyric Captions.",
};
export const viewport: Viewport = { themeColor: "#131417" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {/* gives edges a hand-cut wobble */}
        <svg aria-hidden className="absolute size-0"><filter id="rough"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="4" /><feDisplacementMap in="SourceGraphic" scale="4" /></filter></svg>
        <MotionConfig reducedMotion="user">{children}</MotionConfig>
      </body>
    </html>
  );
}
