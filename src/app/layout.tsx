import type { Metadata } from "next";
import { Fraunces, IBM_Plex_Sans, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  axes: ["opsz"],
  display: "swap",
});

const ibmPlexSans = IBM_Plex_Sans({
  variable: "--font-ibm-plex-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-ibm-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Recurrence — Reliability Intelligence",
  description: "Turns your engineering org's postmortem history into pattern recognition. Surfaces recurring failure families before they become the worst incident of the year.",
  openGraph: {
    title: "Recurrence — Reliability Intelligence",
    description: "Pattern recognition across your incident corpus. For VPs of Engineering who need to answer: why does this keep happening?",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${ibmPlexSans.variable} ${ibmPlexMono.variable}`}
    >
      <body className="min-h-screen" style={{ background: "var(--paper)" }}>
        <div className="relative z-10">
          {children}
        </div>
      </body>
    </html>
  );
}
