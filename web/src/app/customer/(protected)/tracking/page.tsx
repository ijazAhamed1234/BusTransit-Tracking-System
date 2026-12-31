"use client";

import React, { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useFleet } from "@/context/fleet-context";
import { LiveBusMap } from "@/components/maps/live-bus-map";
import { StatusBadge } from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{t("liveMapTitle")}</h1>
          <p className="text-xs text-muted-foreground">{t("demoDataBadge")}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            variant={selectedRouteId === null ? "default" : "outline"}
            onClick={() => {
              setSelectedRouteId(null);
              setSelectedBusId(null);
            }}
          >
            {t("allRoutes")}
          </Button>
          {routes.map((r) => (
            <Button
              key={r.routeId}
              size="sm"
              variant={selectedRouteId === r.routeId ? "default" : "outline"}
              onClick={() => setSelectedRouteId(r.routeId)}
            >
              {r.routeNumber}: {r.name[locale]}
            </Button>
          ))}
        </div>
      </div>

      <LiveBusMap
        buses={visibleBuses}
        routes={routes}
        stops={stops}
        selectedBusId={selectedBusId}
        selectedRouteId={selectedRouteId}
        onSelectBus={setSelectedBusId}
        heightClassName="h-[520px]"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {visibleBuses.map((bus) => (
          <Card
            key={bus.busId}
            className="cursor-pointer hover:border-primary/60 transition-colors"
            onClick={() => setSelectedBusId(bus.busId)}
          >
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle className="text-base">{bus.busNumber}</CardTitle>
              <StatusBadge status={bus.status} />
            </CardHeader>
            <CardContent className="text-xs space-y-1 text-muted-foreground">
              <p className="text-foreground font-medium">
                {bus.route?.name[locale]}
              </p>
              <p>
                {t("currentSpeed")}: {bus.location.speed} {tCommon("kmh")}
              </p>
              <p>
                {t("nextStop")}: {bus.nextStop?.name[locale] || "—"} (
                {bus.etaMinutes !== undefined
                  ? `${bus.etaMinutes} ${tCommon("min")}`
                  : "—"}
                )
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
