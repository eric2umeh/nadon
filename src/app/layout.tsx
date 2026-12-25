import type { Metadata } from "next";
import { DM_Sans } from "next/font/google";
import { headers } from "next/headers";
import "./globals.css";

const sans = DM_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Nadon | Used goods from Japan to Lagos",
  description:
    "Wholesale used bicycles, vehicles, game consoles, machines, generators and more from Japan. Alaba International Market, Lagos.",
  icons: {
    icon: "/logo-mark.svg",
  },
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const locale = (await headers()).get("x-locale") || "en";
  return (
    <html
      lang={locale}
      className={`${sans.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-paper text-ink">{children}</body>
    </html>
  );
}
