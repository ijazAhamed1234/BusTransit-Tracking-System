"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  Home,
  MapPin,
  Route,
  MapPinned,
  Star,
  Sparkles,
  Bell,
  User,
  LogOut,
} from "lucide-react";
import { signOut } from "firebase/auth";
import { APP_CONFIG } from "@/lib/constants";
import { getFirebaseClientAuth } from "@/lib/firebase/client";
import { BrandLogo } from "@/components/common/brand-logo";
import { ThemeSwitcher } from "@/components/common/theme-switcher";
import { LanguageSwitcher } from "@/components/common/language-switcher";
import { DemoBanner } from "@/components/common/demo-banner";
import { useFleet } from "@/context/fleet-context";
import { useAuth } from "@/context/auth-context";
import { cn } from "@/lib/utils";
import type { ServerSession } from "@/lib/auth/session";

export function CustomerShell({
  session,
  children,
}: {
  session: ServerSession;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const t = useTranslations("nav");
  const { notifications } = useFleet();
  const { firebaseUser, profile } = useAuth();
  const unreadCount = notifications.filter((n) => !n.read).length;
  const displayName =
    profile?.displayName || firebaseUser?.displayName || session.displayName;
  const initials = displayName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const navItems = [
    { href: "/customer/dashboard", label: t("home"), icon: Home },
    { href: "/customer/tracking", label: t("liveTracking"), icon: MapPin },
    { href: "/customer/routes", label: t("routes"), icon: Route },
    { href: "/customer/stops", label: t("stops"), icon: MapPinned },
    { href: "/customer/favorites", label: t("favorites"), icon: Star },
    { href: "/customer/ai-assistant", label: t("aiAssistant"), icon: Sparkles },
    {
      href: "/customer/notifications",
      label: t("notifications"),
      icon: Bell,
      badge: unreadCount,
    },
    { href: "/customer/profile", label: t("profile"), icon: User },
  ];

  const handleLogout = async () => {
    if (!APP_CONFIG.isDemoMode) {
      const auth = getFirebaseClientAuth();
      if (auth) await signOut(auth).catch(() => {});
    }
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/customer/login");
    router.refresh();
  };

  return (
    <div className="min-h-screen flex flex-col bg-background pb-20 lg:pb-0">
      <DemoBanner />

      {/* Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-navigation/95 backdrop-blur-md text-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <BrandLogo href="/customer/dashboard" inverted />

          <nav
            aria-label="Customer Navigation"
            className="hidden lg:flex items-center gap-1 rounded-full bg-white/5 p-1 border border-white/10"
          >
            {navItems.map(({ href, label, icon: Icon, badge }) => {
              const active = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  className={cn(
                    "relative inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-all duration-150",
                    active
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-slate-300 hover:bg-white/10 hover:text-white"
                  )}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span>{label}</span>
                  {badge ? (
                    <span className="ml-0.5 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-error px-1 text-[10px] font-bold leading-none text-white">
                      {badge}
                    </span>
                  ) : null}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            <ThemeSwitcher compact />
            <div className="hidden sm:flex items-center gap-2 pl-2 ml-1 border-l border-white/10">
              <span
                aria-hidden="true"
                className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-[11px] font-semibold text-white ring-1 ring-white/15"
              >
                {initials || "U"}
              </span>
              <span className="text-xs font-medium text-slate-200 truncate max-w-[120px]">
                {displayName}
              </span>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              title={t("logout")}
              aria-label={t("logout")}
              className="inline-flex items-center gap-1.5 rounded-[8px] border border-white/15 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/15 hover:text-white transition-colors cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden xl:inline">{t("logout")}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        {children}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile Navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 border-t border-border bg-card/95 backdrop-blur-md shadow-[0_-4px_20px_rgba(15,23,42,0.08)] grid grid-cols-5 h-16 px-1"
      >
        {[
          navItems[0],
          navItems[1],
          navItems[2],
          navItems[5],
          navItems[7],
        ].map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors",
                active
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <span
                className={cn(
                  "flex items-center justify-center rounded-full px-3 py-1 transition-colors",
                  active ? "bg-primary/12 text-primary" : "bg-transparent"
                )}
              >
                <Icon className="h-4 w-4" />
              </span>
              <span className="truncate max-w-[64px]">{label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
