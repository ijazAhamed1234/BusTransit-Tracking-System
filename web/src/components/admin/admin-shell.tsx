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
  const initials = displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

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
            "hidden lg:flex flex-col border-r border-slate-800/80 bg-navigation text-white transition-all duration-200 ease-out shrink-0 sticky top-0 h-screen",
            collapsed ? "w-[74px]" : "w-64"
          )}
        >
          <div
            className={cn(
              "h-16 px-4 flex items-center border-b border-slate-800/80",
              collapsed ? "justify-center" : "justify-between"
            )}
          >
            {!collapsed && <BrandLogo href="/admin/dashboard" inverted />}
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              aria-label="Toggle sidebar"
              className="rounded-[8px] p-1.5 text-slate-400 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
            >
              {collapsed ? (
                <PanelLeftOpen className="h-4.5 w-4.5" />
              ) : (
                <PanelLeftClose className="h-4.5 w-4.5" />
              )}
            </button>
          </div>

          <nav
            aria-label="Admin Navigation"
            className="flex-1 px-2.5 py-4 space-y-1 overflow-y-auto"
          >
            {navItems.map(({ href, label, icon: Icon }) => {
              const active = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  title={collapsed ? label : undefined}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "group relative flex items-center gap-3 rounded-[8px] px-3 py-2 text-sm font-medium transition-all duration-150",
                    collapsed && "justify-center px-2",
                    active
                      ? "bg-white/12 text-white shadow-xs"
                      : "text-slate-400 hover:bg-white/6 hover:text-slate-100"
                  )}
                >
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-1.5 bottom-1.5 w-1 rounded-r-full bg-primary"
                    />
                  )}
                  <Icon
                    className={cn(
                      "h-4 w-4 shrink-0 transition-colors",
                      active
                        ? "text-primary"
                        : "text-slate-400 group-hover:text-slate-200"
                    )}
                  />
                  {!collapsed && <span className="truncate">{label}</span>}
                </Link>
              );
            })}
          </nav>

          <div className="p-2.5 border-t border-slate-800/80">
            <button
              type="button"
              onClick={handleLogout}
              title={collapsed ? t("logout") : undefined}
              className={cn(
                "w-full flex items-center gap-3 rounded-[8px] px-3 py-2 text-sm font-medium text-slate-400 hover:bg-white/8 hover:text-white transition-colors cursor-pointer",
                collapsed && "justify-center px-2"
              )}
            >
              <LogOut className="h-4 w-4 shrink-0" />
              {!collapsed && <span className="truncate">{t("logout")}</span>}
            </button>
          </div>
        </aside>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div
            className="fixed inset-0 z-50 lg:hidden bg-black/60 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileOpen(false)}
          >
            <aside
              onClick={(e) => e.stopPropagation()}
              className="w-72 h-full bg-navigation text-white flex flex-col border-r border-slate-800 shadow-2xl"
            >
              <div className="h-16 flex items-center justify-between px-4 border-b border-slate-800/80">
                <BrandLogo href="/admin/dashboard" inverted />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close menu"
                  className="rounded-[8px] p-1.5 text-slate-400 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav
                aria-label="Admin Mobile Navigation"
                className="flex-1 p-3 space-y-1 overflow-y-auto"
              >
                {navItems.map(({ href, label, icon: Icon }) => {
                  const active = pathname === href;
                  return (
                    <Link
                      key={href}
                      href={href}
                      onClick={() => setMobileOpen(false)}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "relative flex items-center gap-3 rounded-[8px] px-3 py-2.5 text-sm font-medium transition-colors",
                        active
                          ? "bg-white/12 text-white"
                          : "text-slate-400 hover:bg-white/6 hover:text-slate-100"
                      )}
                    >
                      {active && (
                        <span
                          aria-hidden="true"
                          className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-primary"
                        />
                      )}
                      <Icon
                        className={cn(
                          "h-4 w-4 shrink-0",
                          active ? "text-primary" : "text-slate-400"
                        )}
                      />
                      <span>{label}</span>
                    </Link>
                  );
                })}
              </nav>
              <div className="p-3 border-t border-slate-800/80">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 rounded-[8px] px-3 py-2.5 text-sm font-medium text-slate-400 hover:bg-white/8 hover:text-white transition-colors cursor-pointer"
                >
                  <LogOut className="h-4 w-4 shrink-0" />
                  <span>{t("logout")}</span>
                </button>
              </div>
            </aside>
          </div>
        )}

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0">
          <header className="sticky top-0 z-20 h-16 border-b border-border bg-card/85 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation menu"
                className="lg:hidden rounded-[8px] border border-border bg-background p-2 text-foreground hover:bg-border/40 transition-colors cursor-pointer"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="hidden sm:flex items-center gap-2.5 min-w-0">
                <span className="h-2 w-2 rounded-full bg-success shrink-0" />
                <span className="text-sm font-semibold tracking-tight text-foreground truncate">
                  {t("adminPortal")}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-2.5">
              <LanguageSwitcher />
              <ThemeSwitcher compact />
              <div className="hidden md:flex items-center gap-2 pl-2 ml-1 border-l border-border">
                <span className="h-7 w-7 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold flex items-center justify-center shrink-0">
                  {initials || "A"}
                </span>
                <span className="text-xs font-medium text-foreground max-w-[140px] truncate">
                  {displayName}
                </span>
              </div>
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
