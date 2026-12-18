import type { Metadata } from "next";
import { Inter, Pixelify_Sans } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

const body = Inter({ variable: "--font-body", subsets: ["latin"] });
const pixel = Pixelify_Sans({
  variable: "--font-pixel-face",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "f* with bureaucracy",
  description:
    "Austrian red tape, played as a quest. Ask a question, get a guide with sources, then play the official form step by step. An independent project.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${body.variable} ${pixel.variable} h-full`}>
      <body className="flex min-h-full flex-col">
        <Providers>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-gold focus:px-4 focus:py-2 focus:font-semibold"
          >
            Skip to main content
          </a>
          <SiteHeader />
          <main id="main" className="flex flex-1 flex-col [&>*]:flex-1">
            {children}
          </main>
          <SiteFooter />
        </Providers>
      </body>
    </html>
  );
}
