"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import {
  Search,
  Star,
  Clock,
  Gauge,
  Sparkles,
  Navigation,
  ArrowRight,
  MapPin,
  X,
  Bus,
} from "lucide-react";
import { useFleet } from "@/context/fleet-context";
import { LiveBusMap } from "@/components/maps/live-bus-map";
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

export default function CustomerDashboardPage() {
  const locale = useLocale() as Locale;
  const t = useTranslations("customer");
  const tCommon = useTranslations("common");
  const tNav = useTranslations("nav");

  const {
    enrichedBuses,
    routes,
    stops,
    favoriteBusIds,
    toggleFavorite,
  } = useFleet();

  const [query, setQuery] = useState("");
  const [selectedRouteId, setSelectedRouteId] = useState<string | null>(null);
  const [selectedBusId, setSelectedBusId] = useState<string | null>("BUS001");

  const filteredBuses = useMemo(() => {
    const q = query.trim().toLowerCase();
    return enrichedBuses.filter((bus) => {
      if (selectedRouteId && bus.routeId !== selectedRouteId) return false;
      if (!q) return true;
      const routeNameEn = bus.route?.name.en.toLowerCase() || "";
      const routeNameTa = bus.route?.name.ta.toLowerCase() || "";
      const destEn = bus.route?.destination.en.toLowerCase() || "";
      const destTa = bus.route?.destination.ta.toLowerCase() || "";
      return (
        bus.busNumber.toLowerCase().includes(q) ||
        routeNameEn.includes(q) ||
        routeNameTa.includes(q) ||
        destEn.includes(q) ||
        destTa.includes(q)
      );
    });
  }, [enrichedBuses, query, selectedRouteId]);

  const selectedBus = useMemo(
    () =>
      enrichedBuses.find((b) => b.busId === selectedBusId) ||
      filteredBuses[0] ||
      null,
    [enrichedBuses, selectedBusId, filteredBuses]
  );

  const onlineCount = filteredBuses.filter((b) => b.status === "online").length;

  return (
    <div className="space-y-6">
      {/* Modern Search & Route Filter Toolbar */}
      <search className="rounded-[12px] border border-border bg-card p-3 shadow-xs flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative flex-1 max-w-xl">
          <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("searchPlaceholder")}
            className="pl-9 pr-8 bg-background"
            aria-label={t("searchPlaceholder")}
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-muted-foreground hover:text-foreground hover:bg-border/40 transition-colors cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : null}
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
          <Button
            size="sm"
            variant={selectedRouteId === null ? "default" : "outline"}
            onClick={() => setSelectedRouteId(null)}
            className="rounded-full shrink-0"
          >
            {t("allRoutes")}
          </Button>
          {routes.map((route) => (
            <Button
              key={route.routeId}
              size="sm"
              variant={selectedRouteId === route.routeId ? "default" : "outline"}
              onClick={() =>
                setSelectedRouteId((prev) =>
                  prev === route.routeId ? null : route.routeId
                )
              }
              className="rounded-full shrink-0"
            >
              {route.routeNumber}
            </Button>
          ))}
        </div>
      </search>

      {/* Main Map-First Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left/Main Map Column */}
        <div className="lg:col-span-8 space-y-5">
          <Card className="overflow-hidden shadow-xs">
            <CardHeader className="pb-3 flex flex-row items-center justify-between gap-2 border-b border-border/60">
              <div>
                <CardTitle className="text-lg">{t("liveMapTitle")}</CardTitle>
                <CardDescription>{t("demoDataBadge")}</CardDescription>
              </div>
              <Badge variant="success" className="shrink-0">
                <span className="h-1.5 w-1.5 rounded-full bg-success animate-pulse" />
                {onlineCount} {tCommon("online")}
              </Badge>
            </CardHeader>
            <CardContent className="p-3 sm:p-4">
              <div className="rounded-[10px] overflow-hidden border border-border/70">
                <LiveBusMap
                  buses={filteredBuses}
                  routes={routes}
                  stops={stops}
                  selectedBusId={selectedBus?.busId}
                  selectedRouteId={selectedRouteId}
                  onSelectBus={(id) => setSelectedBusId(id)}
                  heightClassName="h-[380px] sm:h-[460px]"
                />
              </div>
            </CardContent>
          </Card>

          {/* Selected Bus Telemetry Details */}
          {selectedBus ? (
            <Card className="shadow-xs">
              <CardHeader className="pb-3 flex flex-row items-start justify-between gap-4 border-b border-border/60">
                <div className="flex items-start gap-3">
                  <div className="h-10 w-10 rounded-[10px] bg-primary/10 text-primary border border-primary/20 flex items-center justify-center shrink-0">
                    <Bus className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <CardTitle className="text-lg">
                        {selectedBus.busNumber}
                      </CardTitle>
                      <StatusBadge status={selectedBus.status} />
                    </div>
                    <CardDescription className="mt-0.5">
                      {selectedBus.route?.name[locale]} (
                      {selectedBus.registrationNumber})
                    </CardDescription>
                  </div>
                </div>
                <Button
                  size="icon"
                  variant="outline"
                  onClick={() => toggleFavorite(selectedBus.busId)}
                  aria-label={
                    favoriteBusIds.includes(selectedBus.busId)
                      ? t("removeFavorite")
                      : t("addFavorite")
                  }
                  className="shrink-0 transition-transform active:scale-95"
                >
                  <Star
                    className={cn(
                      "h-4 w-4 transition-colors",
                      favoriteBusIds.includes(selectedBus.busId)
                        ? "fill-warning text-warning"
                        : "text-muted-foreground"
                    )}
                  />
                </Button>
              </CardHeader>
              <CardContent className="pt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="rounded-[10px] border border-border bg-background/70 p-3 flex flex-col justify-between">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                      {t("currentSpeed")}
                    </p>
                    <span className="h-6 w-6 rounded-[6px] bg-primary/10 text-primary flex items-center justify-center shrink-0">
                      <Gauge className="h-3.5 w-3.5" />
                    </span>
                  </div>
                  <p className="text-lg font-bold tabular-nums mt-2">
                    {selectedBus.location.speed}{" "}
                    <span className="text-xs font-medium text-muted-foreground">
                      {tCommon("kmh")}
                    </span>
                  </p>
                </div>

                <div className="rounded-[10px] border border-border bg-background/70 p-3 flex flex-col justify-between">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                      {t("nextStop")}
                    </p>
                    <span className="h-6 w-6 rounded-[6px] bg-success/10 text-success flex items-center justify-center shrink-0">
                      <MapPin className="h-3.5 w-3.5" />
                    </span>
                  </div>
                  <p className="text-sm font-semibold mt-2 truncate">
                    {selectedBus.nextStop?.name[locale] || "—"}
                  </p>
                </div>

                <div className="rounded-[10px] border border-border bg-background/70 p-3 flex flex-col justify-between">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                      {t("eta")}
                    </p>
                    <span className="h-6 w-6 rounded-[6px] bg-ai-background text-ai-accent flex items-center justify-center shrink-0">
                      <Navigation className="h-3.5 w-3.5" />
                    </span>
                  </div>
                  <p className="text-lg font-bold text-primary tabular-nums mt-2">
                    {selectedBus.etaMinutes !== undefined
                      ? `~${selectedBus.etaMinutes} ${tCommon("mins")}`
                      : "—"}
                  </p>
                </div>

                <div className="rounded-[10px] border border-border bg-background/70 p-3 flex flex-col justify-between">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                      {t("lastUpdated")}
                    </p>
                    <span className="h-6 w-6 rounded-[6px] bg-border/50 text-muted-foreground flex items-center justify-center shrink-0">
                      <Clock className="h-3.5 w-3.5" />
                    </span>
                  </div>
                  <p className="text-sm font-medium mt-2 truncate">
                    {selectedBus.location.timestamp
                      ? formatRelativeTime(selectedBus.location.timestamp, locale)
                      : "—"}
                  </p>
                </div>
              </CardContent>
            </Card>
          ) : null}
        </div>

        {/* Right Column: Upcoming Buses & AI Predictions */}
        <div className="lg:col-span-4 space-y-5">
          {/* Upcoming Buses */}
          <Card className="shadow-xs">
            <CardHeader className="pb-3 flex flex-row items-center justify-between gap-2 border-b border-border/60">
              <div>
                <CardTitle>{t("upcomingBuses")}</CardTitle>
                <CardDescription>
                  {filteredBuses.length} {tCommon("active").toLowerCase()}
                </CardDescription>
              </div>
              <Badge variant="neutral" className="tabular-nums">
                {filteredBuses.length}
              </Badge>
            </CardHeader>
            <CardContent className="pt-3 space-y-2.5 max-h-[420px] overflow-y-auto">
              {filteredBuses.length === 0 ? (
                <p className="text-sm text-muted-foreground py-8 text-center">
                  {tCommon("noResults")}
                </p>
              ) : (
                filteredBuses.map((bus) => {
                  const isFav = favoriteBusIds.includes(bus.busId);
                  const isSelected = selectedBus?.busId === bus.busId;
                  return (
                    <div
                      key={bus.busId}
                      onClick={() => setSelectedBusId(bus.busId)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setSelectedBusId(bus.busId);
                        }
                      }}
                      className={cn(
                        "rounded-[10px] border p-3.5 transition-all duration-150 cursor-pointer",
                        isSelected
                          ? "border-primary bg-primary/5 ring-1 ring-primary/20 shadow-xs"
                          : "border-border bg-background/60 hover:border-primary/50 hover:bg-card"
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="font-semibold text-sm tracking-tight">
                            {bus.busNumber}
                          </span>
                          {bus.route?.routeNumber ? (
                            <span className="rounded-md bg-border/50 px-1.5 py-0.5 text-[10px] font-semibold text-foreground">
                              {bus.route.routeNumber}
                            </span>
                          ) : null}
                          <StatusBadge status={bus.status} />
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFavorite(bus.busId);
                          }}
                          aria-label={
                            isFav ? t("removeFavorite") : t("addFavorite")
                          }
                          className="p-1 rounded-full hover:bg-border/40 transition-colors cursor-pointer shrink-0"
                        >
                          <Star
                            className={cn(
                              "h-4 w-4 transition-colors",
                              isFav
                                ? "fill-warning text-warning"
                                : "text-muted-foreground"
                            )}
                          />
                        </button>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1.5 truncate">
                        {bus.route?.name[locale]}
                      </p>
                      <div className="flex items-center justify-between gap-2 text-xs mt-2.5 pt-2.5 border-t border-border/60">
                        <span className="text-muted-foreground truncate flex items-center gap-1">
                          <MapPin className="h-3 w-3 shrink-0" />
                          {bus.nextStop?.name[locale] || "—"}
                        </span>
                        <span className="inline-flex items-center rounded-full bg-primary/10 text-primary px-2 py-0.5 text-[11px] font-semibold tabular-nums shrink-0">
                          {bus.etaMinutes !== undefined
                            ? `${bus.etaMinutes} ${tCommon("min")}`
                            : "—"}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>

          {/* Elevated AI Arrival Predictions & Assistant Entry */}
          <Card className="border-ai-accent/35 bg-gradient-to-br from-ai-background/70 via-card to-card shadow-xs">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-[8px] bg-ai-background text-ai-accent border border-ai-accent/25 flex items-center justify-center shrink-0">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div>
                  <CardTitle className="text-base text-ai-accent">
                    {t("aiPredictionsTitle")}
                  </CardTitle>
                  <CardDescription className="text-xs mt-0.5">
                    {t("aiPredictionDisclaimer")}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {enrichedBuses
                .filter((b) => b.status !== "offline")
                .slice(0, 3)
                .map((b) => (
                  <div
                    key={b.busId}
                    onClick={() => setSelectedBusId(b.busId)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setSelectedBusId(b.busId);
                      }
                    }}
                    className="flex items-center justify-between gap-2 text-xs rounded-[10px] bg-card/90 border border-border hover:border-ai-accent/40 px-3 py-2.5 transition-colors cursor-pointer"
                  >
                    <div className="min-w-0 truncate">
                      <span className="font-semibold text-foreground">
                        {b.busNumber}
                      </span>
                      <span className="text-muted-foreground ml-1.5">
                        → {b.nextStop?.name[locale]}
                      </span>
                    </div>
                    <span className="font-semibold text-ai-accent bg-ai-background px-2 py-0.5 rounded-full tabular-nums shrink-0">
                      ~{b.etaMinutes ?? 5} {tCommon("min")}
                    </span>
                  </div>
                ))}

              <Link href="/customer/ai-assistant" className="block pt-1.5">
                <Button variant="ai" className="w-full shadow-xs" size="sm">
                  <Sparkles className="h-4 w-4" />
                  {tNav("aiAssistant")}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
