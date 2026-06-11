import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "B2 File Explorer",
  description: "Private Backblaze B2 file explorer",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
