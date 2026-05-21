import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SSL Classifier — Self-Supervised Learning under Low Data Regime",
  description:
    "A production-quality AI image classification system built with self-supervised learning techniques applied to CIFAR-10 and STL-10 datasets.",
  keywords: ["SSL", "self-supervised learning", "image classification", "CIFAR-10", "STL-10", "ResNet", "EfficientNet"],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="gradient-mesh min-h-screen">{children}</body>
    </html>
  );
}
