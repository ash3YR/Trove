import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Trove",
  description: "Your study second brain - upload, search, ask, and organize your documents.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
