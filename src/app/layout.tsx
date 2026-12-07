import type { Metadata, Viewport } from "next";
import { caps, display, sans } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "Aarav & Sayali | 21 February 2027 · Pune",
  description:
    "A Maharashtrian wedding invitation as a sunlit walk through Parvati Wada Mandapam: from dawn lanterns and rangoli to Mangalashtak, Pangat, and Deepotsav. Sunday, 21 February 2027, Pune.",
};

export const viewport: Viewport = {
  themeColor: "#8ecaff",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${display.variable} ${caps.variable} ${sans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
