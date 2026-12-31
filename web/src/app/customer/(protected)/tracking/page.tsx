"use client";

import React, { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Gauge, MapPin, Navigation } from "lucide-react";
import { useFleet } from "@/context/fleet-context";
import { LiveBusMap } from "@/components/maps/live-bus-map";
import { StatusBadge } from "@/components/common/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { Locale } from "@/types";

export default function CustomerTrackingPage() {
  const locale = useLocale() as Locale;
  const t = useTranslations("customer");
  const tCommon = useTranslations("common");
  const { enrichedBuses, routes, stops } = useFleet();
  const [selectedRouteId, setSelectedRouteId] = useState<string | null>(null);
  const [selectedBusId, setSelectedBusId] = useState<string | null>(null);

  const visibleBuses = selectedRouteId
    ? enrichedBuses.filter((b) => b.routeId === selectedRouteId)
    : enrichedBuses;

  const onlineCount = visibleBuses.filter((b) => b.status === "online").length;

  return (
    <div className="space-y-5">
      <div className="rounded-[12px] border border-border bg-card p-4 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
              {t("liveMapTitle")}
            </h1>
            <p className="text-xs text-muted-foreground mt-0.5">
              {t("demoDataBadge")}
            </p>
          </div>
          <Badge variant="success" className="lg:hidden shrink-0">
            <span className="h-1.5 w-1.5 rounded-full bg-success animate-pulse" />
            {onlineCount} {tCommon("online")}
          </Badge>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0">
          <Badge variant="success" className="hidden lg:inline-flex shrink-0 mr-1">
            <span className="h-1.5 w-1.5 rounded-full bg-success animate-pulse" />
            {onlineCount} {tCommon("online")}
          </Badge>
          <Button
            size="sm"
            variant={selectedRouteId === null ? "default" : "outline"}
            onClick={() => {
              setSelectedRouteId(null);
              setSelectedBusId(null);
            }}
            className="rounded-full shrink-0"
          >
            {t("allRoutes")}
          </Button>
          {routes.map((r) => (
            <Button
              key={r.routeId}
              size="sm"
              variant={selectedRouteId === r.routeId ? "default" : "outline"}
              onClick={() => setSelectedRouteId(r.routeId)}
              className="rounded-full shrink-0"
            >
              {r.routeNumber}: {r.name[locale]}
            </Button>
          ))}
        </div>
      </div>

      <Card className="overflow-hidden shadow-xs">
        <CardContent className="p-3 sm:p-4">
          <div className="rounded-[10px] overflow-hidden border border-border/70">
            <LiveBusMap
              buses={visibleBuses}
              routes={routes}
              stops={stops}
              selectedBusId={selectedBusId}
              selectedRouteId={selectedRouteId}
              onSelectBus={setSelectedBusId}
              heightClassName="h-[460px] sm:h-[520px]"
            />
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {visibleBuses.map((bus) => {
          const isSelected = selectedBusId === bus.busId;
          return (
            <Card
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
                "cursor-pointer transition-all duration-150 shadow-xs",
                isSelected
                  ? "border-primary bg-primary/5 ring-1 ring-primary/20"
                  : "hover:border-primary/50"
              )}
            >
              <CardHeader className="pb-2.5 flex flex-row items-center justify-between gap-2 border-b border-border/50">
                <div className="flex items-center gap-2 min-w-0">
                  <CardTitle className="text-base">{bus.busNumber}</CardTitle>
                  {bus.route?.routeNumber ? (
                    <span className="rounded-md bg-border/50 px-1.5 py-0.5 text-[10px] font-semibold text-foreground">
                      {bus.route.routeNumber}
                    </span>
                  ) : null}
                </div>
                <StatusBadge status={bus.status} />
              </CardHeader>
              <CardContent className="pt-3 text-xs space-y-2.5">
                <p className="text-foreground font-medium truncate">
                  {bus.route?.name[locale]}
                </p>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <div className="rounded-[8px] bg-background/80 border border-border/70 px-2.5 py-1.5">
                    <span className="text-[10px] uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                      <Gauge className="h-3 w-3" />
                      {t("currentSpeed")}
                    </span>
                    <span className="font-semibold text-foreground tabular-nums mt-0.5 block">
                      {bus.location.speed} {tCommon("kmh")}
                    </span>
                  </div>
                  <div className="rounded-[8px] bg-background/80 border border-border/70 px-2.5 py-1.5">
                    <span className="text-[10px] uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                      <Navigation className="h-3 w-3" />
                      {t("eta")}
                    </span>
                    <span className="font-semibold text-primary tabular-nums mt-0.5 block">
                      {bus.etaMinutes !== undefined
                        ? `${bus.etaMinutes} ${tCommon("min")}`
                        : "—"}
                    </span>
                  </div>
                </div>
                <p className="text-muted-foreground flex items-center gap-1.5 truncate pt-0.5">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-primary" />
                  <span className="truncate">
                    {t("nextStop")}:{" "}
                    <span className="text-foreground font-medium">
                      {bus.nextStop?.name[locale] || "—"}
                    </span>
                  </span>
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
