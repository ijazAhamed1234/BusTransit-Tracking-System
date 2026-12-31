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

  return (
    <div className="space-y-6">
      {/* Search & Filter Bar */}
      <search className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative flex-1 max-w-xl">
          <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("searchPlaceholder")}
            className="pl-9"
            aria-label={t("searchPlaceholder")}
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
          <Button
            size="sm"
            variant={selectedRouteId === null ? "default" : "outline"}
            onClick={() => setSelectedRouteId(null)}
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
            >
              {route.routeNumber}
            </Button>
          ))}
        </div>
      </search>

      {/* Main Map-First Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left/Main Map Column */}
        <div className="lg:col-span-8 space-y-4">
          <Card>
            <CardHeader className="pb-3 flex flex-row items-center justify-between gap-2">
              <div>
                <CardTitle>{t("liveMapTitle")}</CardTitle>
                <CardDescription>{t("demoDataBadge")}</CardDescription>
              </div>
              <Badge variant="default">
                {filteredBuses.filter((b) => b.status === "online").length}{" "}
                {tCommon("online")}
              </Badge>
            </CardHeader>
            <CardContent>
              <LiveBusMap
                buses={filteredBuses}
                routes={routes}
                stops={stops}
                selectedBusId={selectedBus?.busId}
                selectedRouteId={selectedRouteId}
                onSelectBus={(id) => setSelectedBusId(id)}
                heightClassName="h-[380px] sm:h-[460px]"
              />
            </CardContent>
          </Card>

          {/* Selected Bus Telemetry Details */}
          {selectedBus ? (
            <Card>
              <CardHeader className="pb-3 flex flex-row items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2.5">
                    <CardTitle className="text-lg">
                      {selectedBus.busNumber}
                    </CardTitle>
                    <StatusBadge status={selectedBus.status} />
                  </div>
                  <CardDescription className="mt-1">
                    {selectedBus.route?.name[locale]} (
                    {selectedBus.registrationNumber})
                  </CardDescription>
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
                >
                  <Star
                    className={cn(
                      "h-4 w-4",
                      favoriteBusIds.includes(selectedBus.busId)
                        ? "fill-warning text-warning"
                        : "text-muted-foreground"
                    )}
                  />
                </Button>
              </CardHeader>
              <CardContent className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="rounded-[8px] border border-border bg-background p-3">
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <Gauge className="h-3.5 w-3.5" />
                    {t("currentSpeed")}
                  </p>
                  <p className="text-base font-semibold mt-1">
                    {selectedBus.location.speed} {tCommon("kmh")}
                  </p>
                </div>
                <div className="rounded-[8px] border border-border bg-background p-3">
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" />
                    {t("nextStop")}
                  </p>
                  <p className="text-sm font-semibold mt-1 truncate">
                    {selectedBus.nextStop?.name[locale] || "—"}
                  </p>
                </div>
                <div className="rounded-[8px] border border-border bg-background p-3">
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <Navigation className="h-3.5 w-3.5" />
                    {t("eta")}
                  </p>
                  <p className="text-base font-semibold text-primary mt-1">
                    {selectedBus.etaMinutes !== undefined
                      ? `~${selectedBus.etaMinutes} ${tCommon("mins")}`
                      : "—"}
                  </p>
                </div>
                <div className="rounded-[8px] border border-border bg-background p-3">
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {t("lastUpdated")}
                  </p>
                  <p className="text-sm font-medium mt-1">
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
          <Card>
            <CardHeader className="pb-3">
              <CardTitle>{t("upcomingBuses")}</CardTitle>
              <CardDescription>
                {filteredBuses.length} {tCommon("active").toLowerCase()}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {filteredBuses.length === 0 ? (
                <p className="text-sm text-muted-foreground py-4 text-center">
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
                        "rounded-[10px] border p-3 transition-colors cursor-pointer",
                        isSelected
                          ? "border-primary bg-primary/5"
                          : "border-border bg-background hover:border-primary/50"
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-sm">
                            {bus.busNumber}
                          </span>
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
                          className="p-1 rounded hover:bg-card"
                        >
                          <Star
                            className={cn(
                              "h-4 w-4",
                              isFav
                                ? "fill-warning text-warning"
                                : "text-muted-foreground"
                            )}
                          />
                        </button>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1 truncate">
                        {bus.route?.name[locale]}
                      </p>
                      <div className="flex items-center justify-between text-xs mt-2 pt-2 border-t border-border/60">
                        <span className="text-muted-foreground truncate">
                          {bus.nextStop?.name[locale] || "—"}
                        </span>
                        <span className="font-semibold text-primary shrink-0">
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

          {/* AI Arrival Predictions & Assistant Entry */}
          <Card className="border-ai-accent/30 bg-ai-background/40">
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2 text-ai-accent">
                <Sparkles className="h-4 w-4" />
                <CardTitle className="text-base">
                  {t("aiPredictionsTitle")}
                </CardTitle>
              </div>
              <CardDescription className="text-xs">
                {t("aiPredictionDisclaimer")}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {enrichedBuses
                .filter((b) => b.status !== "offline")
                .slice(0, 3)
                .map((b) => (
                  <div
                    key={b.busId}
                    className="flex items-center justify-between text-xs rounded-[8px] bg-card border border-border px-3 py-2"
                  >
                    <div>
                      <span className="font-semibold">{b.busNumber}</span>
                      <span className="text-muted-foreground ml-1.5">
                        → {b.nextStop?.name[locale]}
                      </span>
                    </div>
                    <span className="font-semibold text-ai-accent">
                      ~{b.etaMinutes ?? 5} {tCommon("min")}
                    </span>
                  </div>
                ))}

              <Link href="/customer/ai-assistant" className="block pt-1">
                <Button variant="ai" className="w-full" size="sm">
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
