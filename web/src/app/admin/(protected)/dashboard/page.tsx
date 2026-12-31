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
import { formatRelativeTime } from "@/lib/utils";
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

  const kpis = [
    {
      label: t("totalBuses"),
      value: stats.totalBuses,
      icon: BusFront,
      color: "text-primary bg-primary/10",
    },
    {
      label: t("activeBuses"),
      value: stats.active,
      icon: CheckCircle2,
      color: "text-success bg-success/10",
    },
    {
      label: t("offlineBuses"),
      value: stats.offline,
      icon: WifiOff,
      color: "text-error bg-error/10",
    },
    {
      label: t("delayedBuses"),
      value: stats.delayed,
      icon: Clock,
      color: "text-warning bg-warning/10",
    },
    {
      label: t("totalRoutes"),
      value: stats.totalRoutes,
      icon: Route,
      color: "text-ai-accent bg-ai-background",
    },
    {
      label: t("connectedDevices"),
      value: `${stats.connectedDevices}/${devices.length}`,
      icon: Cpu,
      color: "text-primary bg-primary/10",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{t("overviewTitle")}</h1>
        <Badge variant="ai">{tCommon("demoMode")}</Badge>
      </div>

      {/* 6 KPI Overview Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        {kpis.map(({ label, value, icon: Icon, color }) => (
          <Card key={label}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-xs text-muted-foreground font-medium">
                  {label}
                </span>
                <span
                  className={`h-8 w-8 rounded-[8px] flex items-center justify-center ${color}`}
                >
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <p className="text-2xl font-bold">{value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Search & Filter Controls */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={`${tCommon("search")}...`}
            className="pl-9"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {(["all", "online", "delayed", "offline"] as const).map((st) => (
            <Button
              key={st}
              size="sm"
              variant={statusFilter === st ? "default" : "outline"}
              onClick={() => setStatusFilter(st)}
            >
              {tCommon(st)}
            </Button>
          ))}
        </div>
      </div>

      {/* Fleet Map & AI Insights / Delay Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-8">
          <CardHeader className="pb-3">
            <CardTitle>{t("fleetMapTitle")}</CardTitle>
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
          <Card className="border-ai-accent/30 bg-ai-background/30">
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2 text-ai-accent">
                <Sparkles className="h-4 w-4" />
                <CardTitle className="text-base">{t("aiInsights")}</CardTitle>
              </div>
              <CardDescription className="text-xs">
                Conventional heuristic insights (Demo)
              </CardDescription>
            </CardHeader>
            <CardContent className="text-xs space-y-2 text-foreground">
              <p className="rounded-[8px] bg-card border border-border p-2.5">
                Route 305 (SB-305C) shows reduced average speed (8 km/h) near
                Race Course.
              </p>
              <p className="rounded-[8px] bg-card border border-border p-2.5">
                Peak fleet utilization expected between 17:00 – 19:00 across
                Gandhipuram hub.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-warning" />
                {t("delayAlerts")}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {alerts
                .filter((a) => !a.resolved)
                .map((alert) => (
                  <div
                    key={alert.alertId}
                    className="rounded-[8px] border border-border bg-background p-3 text-xs space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold">{alert.title[locale]}</span>
                      <Badge
                        variant={
                          alert.severity === "critical" ? "error" : "warning"
                        }
                      >
                        {alert.severity}
                      </Badge>
                    </div>
                    <p className="text-muted-foreground">
                      {alert.description[locale]}
                    </p>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => resolveAlert(alert.alertId)}
                    >
                      {tCommon("confirm")}
                    </Button>
                  </div>
                ))}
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
      <Card>
        <CardHeader>
          <CardTitle>{t("recentActivity")}</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-border text-xs text-muted-foreground">
                <th className="py-2.5 px-3">{t("busNumber")}</th>
                <th className="py-2.5 px-3">{t("route")}</th>
                <th className="py-2.5 px-3">{t("driverName")}</th>
                <th className="py-2.5 px-3">{tCommon("status")}</th>
                <th className="py-2.5 px-3">Speed</th>
                <th className="py-2.5 px-3">Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredBuses.map((bus) => (
                <tr key={bus.busId} className="hover:bg-background/60">
                  <td className="py-2.5 px-3 font-medium">{bus.busNumber}</td>
                  <td className="py-2.5 px-3 text-muted-foreground">
                    {bus.route?.name[locale] || "—"}
                  </td>
                  <td className="py-2.5 px-3">{bus.driverName}</td>
                  <td className="py-2.5 px-3">
                    <StatusBadge status={bus.status} />
                  </td>
                  <td className="py-2.5 px-3">
                    {bus.location.speed} {tCommon("kmh")}
                  </td>
                  <td className="py-2.5 px-3 text-xs text-muted-foreground">
                    {bus.location.timestamp
                      ? formatRelativeTime(bus.location.timestamp, locale)
                      : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
