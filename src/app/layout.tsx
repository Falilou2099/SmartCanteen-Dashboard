import type { Metadata } from "next";
import { Inter, Sora } from "next/font/google";
import "./globals.css";
import { AppSidebar } from "@/components/app-sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const sora = Sora({
  variable: "--font-sora",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "SmartCanteen — Dashboard",
  description: "Dashboard de gestion de cantine intelligente",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className={`${inter.variable} ${sora.variable}`}>
      <body className="min-h-screen antialiased">
        <TooltipProvider>
          <div className="flex min-h-screen">
            <AppSidebar />
            <div className="flex-1 min-w-0 flex flex-col">
              {children}
            </div>
          </div>
        </TooltipProvider>
      </body>
    </html>
  );
}
