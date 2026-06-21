import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pathora — Your path to the right role",
  description: "AI-powered career matching. Find roles you genuinely fit, improve your CV, and apply with confidence.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body className="bg-pearl text-espresso antialiased">{children}</body></html>;
}
