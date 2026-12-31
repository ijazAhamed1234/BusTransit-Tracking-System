"use client";

import React, { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  BusFront,
  CheckCircle2,
  WifiOff,
  Clock,
  Route,
  Cpu,
  Sparkles,
  AlertTriangle,
  Search,
  Radio,
} from "lucide-react";
import { useFleet } from "@/context/fleet-context";
import { LiveBusMap } from "@/components/maps/live-bus-map";
import { FleetCharts } from "@/components/charts/fleet-charts";
import { StatusBadge } from "@/components/common/status-badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn, formatRelativeTime } from "@/lib/utils";
import type { Locale } from "@/types";

export default function AdminDashboardPage() {
  const locale = useLocale() as Locale;
  const t = useTranslations("admin");
  const tCommon = useTranslations("common");
  const { enrichedBuses, routes, stops, devices, alerts, resolveAlert } =
    useFleet();

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const stats = useMemo(() => {
    const active = enrichedBuses.filter((b) => b.status === "online").length;
    const offline = enrichedBuses.filter((b) => b.status === "offline").length;
    const delayed = enrichedBuses.filter((b) => b.status === "delayed").length;
    const connectedDevices = devices.filter(
      (d) => d.status === "connected"
    ).length;
    return {
      totalBuses: enrichedBuses.length,
      active,
      offline,
      delayed,
      totalRoutes: routes.length,
      connectedDevices,
    };
  }, [enrichedBuses, routes.length, devices]);

  const filteredBuses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return enrichedBuses.filter((b) => {
      if (statusFilter !== "all" && b.status !== statusFilter) return false;
      if (!q) return true;
      return (
        b.busNumber.toLowerCase().includes(q) ||
        b.driverName.toLowerCase().includes(q) ||
        (b.route?.name[locale].toLowerCase().includes(q) ?? false)
      );
    });
  }, [enrichedBuses, searchQuery, statusFilter, locale]);

  const activeAlerts = useMemo(
    () => alerts.filter((a) => !a.resolved),
    [alerts]
  );

  const kpis = [
    {
      label: t("totalBuses"),
      value: stats.totalBuses,
      icon: BusFront,
      iconClass: "text-primary bg-primary/10 ring-1 ring-primary/20",
    },
    {
      label: t("activeBuses"),
      value: stats.active,
      icon: CheckCircle2,
      iconClass: "text-success bg-success/10 ring-1 ring-success/20",
    },
    {
      label: t("offlineBuses"),
      value: stats.offline,
      icon: WifiOff,
      iconClass: "text-error bg-error/10 ring-1 ring-error/20",
    },
    {
      label: t("delayedBuses"),
      value: stats.delayed,
      icon: Clock,
      iconClass: "text-warning bg-warning/10 ring-1 ring-warning/20",
    },
    {
      label: t("totalRoutes"),
      value: stats.totalRoutes,
      icon: Route,
      iconClass: "text-ai-accent bg-ai-background ring-1 ring-ai-accent/20",
    },
    {
      label: t("connectedDevices"),
      value: `${stats.connectedDevices}/${devices.length}`,
      icon: Cpu,
      iconClass: "text-primary bg-primary/10 ring-1 ring-primary/20",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            {t("overviewTitle")}
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="ai" className="gap-1.5">
            <Radio className="h-3 w-3" />
            {tCommon("demoMode")}
          </Badge>
        </div>
      </div>

      {/* 6 KPI Overview Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        {kpis.map(({ label, value, icon: Icon, iconClass }) => (
          <Card
            key={label}
            className="transition-all duration-150 hover:border-primary/30 hover:shadow-sm"
          >
            <CardContent className="p-4 flex flex-col justify-between gap-3">
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs font-medium text-muted-foreground leading-snug">
                  {label}
                </span>
                <span
                  className={cn(
                    "h-8 w-8 rounded-[8px] flex items-center justify-center shrink-0",
                    iconClass
                  )}
                >
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <p className="text-2xl font-bold tracking-tight tabular-nums text-foreground">
                {value}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Search & Filter Controls */}
      <Card className="p-3">
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <Input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`${tCommon("search")}...`}
              className="pl-9 bg-background"
            />
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            {(["all", "online", "delayed", "offline"] as const).map((st) => {
              const active = statusFilter === st;
              return (
                <Button
                  key={st}
                  size="sm"
                  variant={active ? "default" : "ghost"}
                  onClick={() => setStatusFilter(st)}
                  className={cn(
                    "rounded-[8px]",
                    !active && "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {tCommon(st)}
                </Button>
              );
            })}
          </div>
        </div>
      </Card>

      {/* Fleet Map & AI Insights / Delay Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-8 overflow-hidden">
          <CardHeader className="pb-3 flex flex-row items-center justify-between space-y-0">
            <CardTitle>{t("fleetMapTitle")}</CardTitle>
            <Badge variant="neutral" className="tabular-nums">
              {filteredBuses.length} / {stats.totalBuses}
            </Badge>
          </CardHeader>
          <CardContent>
            <LiveBusMap
              buses={filteredBuses}
              routes={routes}
              stops={stops}
              heightClassName="h-[380px]"
            />
          </CardContent>
        </Card>

        <div className="lg:col-span-4 space-y-5">
          <Card className="border-ai-accent/30 bg-ai-background/40">
            <CardHeader className="pb-2.5">
              <div className="flex items-center gap-2 text-ai-accent">
                <span className="h-6 w-6 rounded-[6px] bg-ai-accent/15 flex items-center justify-center">
                  <Sparkles className="h-3.5 w-3.5" />
                </span>
                <CardTitle className="text-base">{t("aiInsights")}</CardTitle>
              </div>
              <CardDescription className="text-xs">
                Conventional heuristic insights (Demo)
              </CardDescription>
            </CardHeader>
            <CardContent className="text-xs space-y-2.5 text-foreground">
              <div className="rounded-[8px] bg-card/90 border border-border p-3 flex items-start gap-2.5">
                <span className="h-1.5 w-1.5 rounded-full bg-ai-accent mt-1.5 shrink-0" />
                <p className="leading-relaxed">
                  Route 305 (SB-305C) shows reduced average speed (8 km/h) near
                  Race Course.
                </p>
              </div>
              <div className="rounded-[8px] bg-card/90 border border-border p-3 flex items-start gap-2.5">
                <span className="h-1.5 w-1.5 rounded-full bg-ai-accent mt-1.5 shrink-0" />
                <p className="leading-relaxed">
                  Peak fleet utilization expected between 17:00 – 19:00 across
                  Gandhipuram hub.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2.5 flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-base flex items-center gap-2">
                <span className="h-6 w-6 rounded-[6px] bg-warning/10 text-warning flex items-center justify-center">
                  <AlertTriangle className="h-3.5 w-3.5" />
                </span>
                {t("delayAlerts")}
              </CardTitle>
              {activeAlerts.length > 0 && (
                <Badge variant="warning" className="tabular-nums">
                  {activeAlerts.length}
                </Badge>
              )}
            </CardHeader>
            <CardContent className="space-y-2.5">
              {activeAlerts.length === 0 ? (
                <div className="rounded-[8px] border border-dashed border-border bg-background/50 p-4 text-center text-xs text-muted-foreground">
                  {tCommon("noData")}
                </div>
              ) : (
                activeAlerts.map((alert) => {
                  const isCritical = alert.severity === "critical";
                  return (
                    <div
                      key={alert.alertId}
                      className={cn(
                        "rounded-[8px] border border-border border-l-4 bg-background p-3 text-xs space-y-2 transition-colors",
                        isCritical ? "border-l-error" : "border-l-warning"
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-semibold text-foreground leading-snug">
                          {alert.title[locale]}
                        </span>
                        <Badge
                          variant={isCritical ? "error" : "warning"}
                          className="shrink-0"
                        >
                          {alert.severity}
                        </Badge>
                      </div>
                      <p className="text-muted-foreground leading-relaxed">
                        {alert.description[locale]}
                      </p>
                      <div className="pt-0.5 flex justify-end">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => resolveAlert(alert.alertId)}
                        >
                          {tCommon("confirm")}
                        </Button>
                      </div>
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Charts */}
      <FleetCharts
        onlineCount={stats.active}
        delayedCount={stats.delayed}
        offlineCount={stats.offline}
      />

      {/* Recent Telemetry Table */}
      <Card className="overflow-hidden">
        <CardHeader className="pb-3 flex flex-row items-center justify-between space-y-0">
          <CardTitle>{t("recentActivity")}</CardTitle>
          <span className="text-xs text-muted-foreground tabular-nums">
            {filteredBuses.length}
          </span>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-background/70 border-y border-border">
              <tr className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                <th className="py-3 px-5">{t("busNumber")}</th>
                <th className="py-3 px-4">{t("route")}</th>
                <th className="py-3 px-4">{t("driverName")}</th>
                <th className="py-3 px-4">{tCommon("status")}</th>
                <th className="py-3 px-4 text-right">Speed</th>
                <th className="py-3 px-5 text-right">Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredBuses.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-8 text-center text-sm text-muted-foreground"
                  >
                    {tCommon("noData")}
                  </td>
                </tr>
              ) : (
                filteredBuses.map((bus) => (
                  <tr
                    key={bus.busId}
                    className="hover:bg-background/60 transition-colors"
                  >
                    <td className="py-3 px-5 font-semibold text-foreground whitespace-nowrap">
                      {bus.busNumber}
                    </td>
                    <td className="py-3 px-4 text-muted-foreground">
                      {bus.route?.name[locale] || "—"}
                    </td>
                    <td className="py-3 px-4 text-foreground whitespace-nowrap">
                      {bus.driverName}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <StatusBadge status={bus.status} />
                    </td>
                    <td className="py-3 px-4 text-right tabular-nums font-medium whitespace-nowrap">
                      {bus.location.speed}{" "}
                      <span className="text-xs font-normal text-muted-foreground">
                        {tCommon("kmh")}
                      </span>
                    </td>
                    <td className="py-3 px-5 text-right text-xs text-muted-foreground tabular-nums whitespace-nowrap">
                      {bus.location.timestamp
                        ? formatRelativeTime(bus.location.timestamp, locale)
                        : "—"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
