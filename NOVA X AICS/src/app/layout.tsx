import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NOVA X AICS",
  description: "Modern enterprise dashboard for NOVA X AICS",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
