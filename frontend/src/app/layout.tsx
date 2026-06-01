import type { Metadata } from "next";
import "./globals.css";
import Script from "next/script";

export const metadata: Metadata = {
  title: "BrewContent AI Support",
  description: "Enterprise AI Support Chatbot",
};

import { GlobalSidebar } from "@/components/Layout/GlobalSidebar";
import { AuthProvider } from "@/contexts/AuthContext";
import { PreferencesProvider } from "@/contexts/PreferencesContext";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen bg-black text-white bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-neutral-900 via-black to-black flex overflow-hidden">
        <AuthProvider>
          <PreferencesProvider>
            <GlobalSidebar />
            <main className="flex-1 overflow-hidden">
              {children}
            </main>
          </PreferencesProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
