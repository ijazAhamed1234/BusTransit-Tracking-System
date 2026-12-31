"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  LayoutDashboard,
  MapPin,
  BusFront,
  Route,
  MapPinned,
  Cpu,
  Users,
  History,
  BarChart3,
  FileSpreadsheet,
  Settings,
  LogOut,
  Menu,
  X,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { signOut } from "firebase/auth";
import { APP_CONFIG } from "@/lib/constants";
import { getFirebaseClientAuth } from "@/lib/firebase/client";
import { BrandLogo } from "@/components/common/brand-logo";
import { ThemeSwitcher } from "@/components/common/theme-switcher";
import { LanguageSwitcher } from "@/components/common/language-switcher";
import { DemoBanner } from "@/components/common/demo-banner";
import { useAuth } from "@/context/auth-context";
import { cn } from "@/lib/utils";
import type { ServerSession } from "@/lib/auth/session";

export function AdminShell({
  session,
  children,
}: {
  session: ServerSession;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const t = useTranslations("nav");
  const { firebaseUser, profile } = useAuth();
  const displayName =
    profile?.displayName || firebaseUser?.displayName || session.displayName;
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { href: "/admin/dashboard", label: t("dashboard"), icon: LayoutDashboard },
    { href: "/admin/tracking", label: t("liveTracking"), icon: MapPin },
    { href: "/admin/buses", label: t("buses"), icon: BusFront },
    { href: "/admin/routes", label: t("routeManagement"), icon: Route },
    { href: "/admin/stops", label: t("stopManagement"), icon: MapPinned },
    { href: "/admin/devices", label: t("devices"), icon: Cpu },
    { href: "/admin/users", label: t("users"), icon: Users },
    { href: "/admin/history", label: t("history"), icon: History },
    { href: "/admin/analytics", label: t("analytics"), icon: BarChart3 },
    { href: "/admin/reports", label: t("reports"), icon: FileSpreadsheet },
    { href: "/admin/settings", label: t("settings"), icon: Settings },
  ];

  const handleLogout = async () => {
    if (!APP_CONFIG.isDemoMode) {
      const auth = getFirebaseClientAuth();
      if (auth) await signOut(auth).catch(() => {});
    }
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <DemoBanner />

      <div className="flex flex-1">
        {/* Desktop Collapsible Sidebar */}
        <aside
          className={cn(
            "hidden lg:flex flex-col border-r border-border bg-navigation text-white transition-all duration-200 shrink-0",
            collapsed ? "w-[72px]" : "w-64"
          )}
        >
          <div className="h-16 px-4 flex items-center justify-between border-b border-slate-800">
            {!collapsed && <BrandLogo href="/admin/dashboard" inverted />}
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              aria-label="Toggle sidebar"
              className="rounded-[8px] p-1.5 text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
            >
              {collapsed ? (
                <PanelLeftOpen className="h-5 w-5" />
              ) : (
                <PanelLeftClose className="h-5 w-5" />
              )}
            </button>
          </div>

          <nav aria-label="Admin Navigation" className="flex-1 p-3 space-y-1 overflow-y-auto">
            {navItems.map(({ href, label, icon: Icon }) => {
              const active = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  title={collapsed ? label : undefined}
                  className={cn(
                    "flex items-center gap-3 rounded-[8px] px-3 py-2 text-sm font-medium transition-colors",
                    active
                      ? "bg-primary text-primary-foreground"
                      : "text-slate-300 hover:bg-white/10 hover:text-white"
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {!collapsed && <span className="truncate">{label}</span>}
                </Link>
              );
            })}
          </nav>

          <div className="p-3 border-t border-slate-800">
            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center gap-3 rounded-[8px] px-3 py-2 text-sm font-medium text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <LogOut className="h-4 w-4 shrink-0" />
              {!collapsed && <span>{t("logout")}</span>}
            </button>
          </div>
        </aside>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div
            className="fixed inset-0 z-50 lg:hidden bg-black/50"
            onClick={() => setMobileOpen(false)}
          >
            <aside
              onClick={(e) => e.stopPropagation()}
              className="w-64 h-full bg-navigation text-white flex flex-col p-3"
            >
              <div className="h-14 flex items-center justify-between px-2 border-b border-slate-800 mb-2">
                <BrandLogo href="/admin/dashboard" inverted />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close menu"
                  className="p-1.5 text-slate-300 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="flex-1 space-y-1 overflow-y-auto">
                {navItems.map(({ href, label, icon: Icon }) => {
                  const active = pathname === href;
                  return (
                    <Link
                      key={href}
                      href={href}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        "flex items-center gap-3 rounded-[8px] px-3 py-2 text-sm font-medium",
                        active
                          ? "bg-primary text-primary-foreground"
                          : "text-slate-300 hover:bg-white/10"
                      )}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{label}</span>
                    </Link>
                  );
                })}
              </nav>
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-3 rounded-[8px] px-3 py-2 text-sm font-medium text-slate-300 hover:bg-white/10 mt-2 border-t border-slate-800 pt-3"
              >
                <LogOut className="h-4 w-4" />
                <span>{t("logout")}</span>
              </button>
            </aside>
          </div>
        )}

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0">
          <header className="sticky top-0 z-20 h-16 border-b border-border bg-card px-4 sm:px-6 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation menu"
                className="lg:hidden rounded-[8px] border border-border p-2 text-foreground hover:bg-background"
              >
                <Menu className="h-5 w-5" />
              </button>
              <span className="text-sm font-semibold text-foreground hidden sm:inline">
                {t("adminPortal")}
              </span>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <LanguageSwitcher />
              <ThemeSwitcher compact />
              <span className="hidden md:inline text-xs text-muted-foreground">
                {displayName}
              </span>
            </div>
          </header>

          <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
