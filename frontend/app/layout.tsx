import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans, Pixelify_Sans, Silkscreen } from "next/font/google";
import "./globals.css";

const body = IBM_Plex_Sans({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body",
  display: "swap",
});

const pixel = Pixelify_Sans({
  subsets: ["latin", "latin-ext"],
  variable: "--font-pixel",
  display: "swap",
});

const micro = Silkscreen({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "700"],
  variable: "--font-micro",
  display: "swap",
});

export const metadata: Metadata = {
  title: "F* with Bureaucracy · Austrian red tape, played through",
  description:
    "Independent help for Austrian administrative tasks, played as a quest. Not a website of the Republic of Austria.",
};

export const viewport: Viewport = {
  themeColor: "#f7f4ec",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${body.variable} ${pixel.variable} ${micro.variable}`}>
      <body>{children}</body>
    </html>
  );
}
