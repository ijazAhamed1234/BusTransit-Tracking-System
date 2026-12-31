import React from "react";
import { BrandLogo } from "@/components/common/brand-logo";
import { ThemeSwitcher } from "@/components/common/theme-switcher";
import { LanguageSwitcher } from "@/components/common/language-switcher";
import { DemoBanner } from "@/components/common/demo-banner";

export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <DemoBanner />
      <header className="sticky top-0 z-30 border-b border-border/70 bg-card/75 backdrop-blur-xl supports-[backdrop-filter]:bg-card/65">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <BrandLogo />
          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            <ThemeSwitcher compact />
          </div>
        </div>
      </header>
      <main className="relative flex-1 flex items-center justify-center p-4 sm:p-6 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-transit-grid [mask-image:radial-gradient(ellipse_70%_60%_at_50%_40%,black,transparent)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-hero-glow"
        />
        <div className="relative w-full flex items-center justify-center">
          {children}
        </div>
      </main>
    </div>
  );
}
