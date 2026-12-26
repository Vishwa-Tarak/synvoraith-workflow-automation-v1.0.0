import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Synvoraith Workflow Automation",
  description: "Synvoraith Workflow Automation Platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
