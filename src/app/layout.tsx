import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SanchezFast Admin Panel",
  description: "SanchezFast API ve operasyon yonetimi icin admin panel arayuzu",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
