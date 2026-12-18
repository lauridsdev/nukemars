import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NukeMars",
  description: "Independent help for Austrian administrative tasks. Not an official government site.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
