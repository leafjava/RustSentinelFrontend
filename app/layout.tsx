'use client'

import "@/styles/globals.css";
import { Link } from "@heroui/link";
import clsx from "clsx";
import { useState } from "react";

import { Providers } from "./providers";

import { siteConfig } from "@/config/site";
import { fontSans } from "@/config/fonts";
import { Navbar } from "@/components/navbar";
import { FloatingButton } from "@/components/floating-button";
import { PopupAssistant } from "@/components/popup-assistant";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);

  return (
    <html suppressHydrationWarning lang="en">
      <head />
      <body
        className={clsx(
          "min-h-screen text-foreground bg-background font-sans antialiased",
          fontSans.variable,
        )}
      >
        <Providers themeProps={{ attribute: "class", defaultTheme: "dark" }}>
          <div className="relative flex flex-col h-screen">
            <Navbar />
            <main className="container mx-auto max-w-7xl pt-16 px-6 flex-grow">
              {children}
            </main>
            <footer className="w-full flex items-center justify-center py-3">
              <Link
                isExternal
                className="flex items-center gap-1 text-current"
                href="https://heroui.com?utm_source=next-app-template"
                title="heroui.com homepage"
              >
                <span className="text-default-600">Powered by</span>
                <p className="text-primary">HeroUI</p>
              </Link>
            </footer>
          </div>
          
          {/* AI 助手浮动按钮 */}
          <FloatingButton onClick={() => setIsAssistantOpen(true)} />
          
          {/* AI 助手弹窗 */}
          <PopupAssistant 
            isOpen={isAssistantOpen} 
            onClose={() => setIsAssistantOpen(false)} 
          />
        </Providers>
      </body>
    </html>
  );
}
