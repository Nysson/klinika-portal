import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Providers } from "@/components/shell/providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "Klinika bemor portali",
  description: "Shifokorga yozilish, tahlillar, retseptlar, xabarlar va to‘lov bitta kabinetda.",
};
export const viewport: Viewport = { themeColor: "#bc0003" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="uz"><body><Providers>{children}</Providers></body></html>;
}
