import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "InteriorERP",
  description: "ERP and CRM for interior design, build, billing, labour, and project teams."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
