import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import { site } from "@/content/site";
import { siteUrl } from "@/lib/site-url";
import "./globals.css";

const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

const title = "Campeças – Mecânica, Lanternagem, Pintura e Autopeças no DF";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: title, template: "%s · Campeças" },
  description: site.description,
  applicationName: site.fullName,
  keywords: [
    "oficina mecânica DF",
    "lanternagem DF",
    "pintura automotiva DF",
    "funilaria e pintura",
    "autopeças DF",
    "troca de óleo",
    "revisão de carro",
    "Campeças",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: "/",
    siteName: site.fullName,
    title,
    description: site.description,
    images: [{ url: "/media/og.jpg", width: 1200, height: 630, alt: site.fullName }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description: site.description,
    images: ["/media/og.jpg"],
  },
  robots: { index: true, follow: true },
  category: "automotive",
};

export const viewport: Viewport = {
  themeColor: "#e8eaed",
  colorScheme: "light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={archivo.variable}>
      <body>{children}</body>
    </html>
  );
}
