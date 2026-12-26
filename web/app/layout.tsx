import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Newsreader } from "next/font/google";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import "./globals.css";

// next/font downloads fonts at build time and self-hosts them.
// Each one becomes a CSS variable that globals.css reads.
const newsreader = Newsreader({ subsets: ["latin"], style: ["normal", "italic"], variable: "--font-newsreader" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains" });

export const metadata: Metadata = {
  // Absolute base so preview-image URLs resolve on LinkedIn/WhatsApp.
  metadataBase: new URL(process.env.SITE_URL || "https://rubrik-web.onrender.com"),
  title: { default: "rubrik. — proof of ability", template: "%s · rubrik." },
  description: "Verify what you can actually do — through realistic work, adaptation and evidence-linked assessment.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${newsreader.variable} ${inter.variable} ${jetbrains.variable}`}>
      <body>
        <a href="#main" className="rb-skip rb-btn rb-btn-sm">Skip to content</a>
        <Nav />
        <main id="main" className="rb-main">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
