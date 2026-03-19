import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "FishDex Peru",
    template: "%s | FishDex Peru"
  },
  description:
    "FishDex Peru con flujo original de login, acuario personal, comunidad y herramientas para pescadores.",
  applicationName: "FishDex Peru",
  openGraph: {
    title: "FishDex Peru",
    description: "Login, FishDex personal, comunidad y experiencia tipo acuario.",
    type: "website"
  },
  twitter: {
    card: "summary_large_image",
    title: "FishDex Peru",
    description: "Acceso FishDex con experiencia de acuario personal peruano."
  }
};

export const viewport: Viewport = {
  colorScheme: "dark",
  themeColor: "#04111d"
};

export default function RootLayout({
  children
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
