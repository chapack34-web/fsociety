import "./globals.css";
import { ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import { RegisterSW } from "./RegisterSW";

export const metadata: Metadata = {
  title: "Fsociety — creado por Mateo Romero",
  description:
    "Web OS educativo de ciberseguridad defensiva. Uso etico y autorizado unicamente.",
  manifest: "/manifest.json",
  appleWebApp: { capable: true, title: "Fsociety" },
  authors: [{ name: "Mateo Romero" }]
};

export const viewport: Viewport = {
  themeColor: "#15234c",
  width: "device-width",
  initialScale: 1
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es">
      <body>
        <RegisterSW />
        {children}
      </body>
    </html>
  );
}
