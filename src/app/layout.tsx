import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Fraunces, Plus_Jakarta_Sans, Sora } from "next/font/google";
import { StoreProvider } from "@/lib/store";
import "./globals.css";

const display = Sora({ subsets: ["latin"], weight: ["600", "700", "800"], variable: "--font-display" });
const body = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"], variable: "--font-body" });
const serif = Fraunces({ subsets: ["latin"], style: ["italic"], weight: ["500", "600"], variable: "--font-serif" });

export const metadata: Metadata = {
  title: "TeamSphere — Multi-tenant workspace & HR",
  description:
    "Run people operations for every company you own from one workspace: employee directory, roles and permissions, leave approvals and attendance — per organization, in English and Urdu.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${serif.variable}`}>
      <body>
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
