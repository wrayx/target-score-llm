import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";

// The files are in the project, so a build needs no download from Google Fonts.
// Weights are listed one by one: text set at 450 then uses 500, as it did before.
const inter = localFont({
  src: [
    { path: "./fonts/inter.woff2", weight: "400" },
    { path: "./fonts/inter.woff2", weight: "500" },
    { path: "./fonts/inter.woff2", weight: "600" },
  ],
  variable: "--next-font-sans",
  display: "swap",
});

const instrumentSerif = localFont({
  src: [
    { path: "./fonts/instrument-serif.woff2", weight: "400", style: "normal" },
    { path: "./fonts/instrument-serif-italic.woff2", weight: "400", style: "italic" },
  ],
  variable: "--next-font-serif",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});

const jetbrainsMono = localFont({
  src: [
    { path: "./fonts/jetbrains-mono.woff2", weight: "400" },
    { path: "./fonts/jetbrains-mono.woff2", weight: "500" },
  ],
  variable: "--next-font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://targets.wrayx.uk"),
  title: "Which hole is new? · target/score",
  description:
    "Find the new hole in four pairs of photos. Then see how Claude and OpenCV tackled the same problem.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "target/score",
  },
  openGraph: {
    type: "website",
    url: "/",
    title: "Which hole is new? · target/score",
    description:
      "Find the new hole in four pairs of photos. Then see how Claude and OpenCV tackled the same problem.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Auto-capture HUD scoring 10 shots on a bullseye target with live telemetry, scoreboard, and tracking overlay.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Which hole is new? · target/score",
    description:
      "Find the new hole in four pairs of photos. Then see how Claude and OpenCV tackled the same problem.",
    images: ["/og-image.png"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="b"
      className={`${inter.variable} ${instrumentSerif.variable} ${jetbrainsMono.variable}`}
    >
      <body id="top">
        <Nav />
        {children}
        <Footer />
      </body>
    </html>
  );
}
