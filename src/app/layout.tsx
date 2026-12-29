import type { Metadata, Viewport } from "next";
import { Inter, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { env } from "@/lib/env";
import { EnlaceAuth } from "@/components/EnlaceAuth";

/* Fuentes alojadas en el propio sitio (sin bloquear el primer dibujo). */
const inter = Inter({ subsets: ["latin"], weight: ["300", "400", "500", "600", "700"], variable: "--f-inter", display: "swap" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--f-mono", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(env.sitioUrl),
  title: { default: "INGENIX · Mantenimiento predictivo y repuestos industriales", template: "%s · INGENIX" },
  description: "Mantenimiento predictivo (termografía, vibraciones, aislamiento, ultrasonido, planes de mantenimiento, escaneo 3D y análisis de gases de combustión) y venta de repuestos industriales en Tungurahua, Cotopaxi, Chimborazo y Pastaza.",
  openGraph: { type: "website", locale: "es_EC", siteName: "INGENIX", images: ["/img/hero.webp"] },
  icons: { icon: "/favicon.svg" },
  robots: { index: true, follow: true },
};
export const viewport: Viewport = { themeColor: "#ffffff", colorScheme: "light", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es-EC" className={`${inter.variable} ${mono.variable}`}>
      <body>
        <EnlaceAuth />
        {children}
      </body>
    </html>
  );
}
