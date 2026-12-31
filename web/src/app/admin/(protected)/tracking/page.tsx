"use client";

import React, { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useFleet } from "@/context/fleet-context";
import { LiveBusMap } from "@/components/maps/live-bus-map";
import { Button } from "@/components/ui/button";
import type { Locale } from "@/types";

export default function AdminTrackingPage() {
  const locale = useLocale() as Locale;
  const t = useTranslations("admin");
  const tCust = useTranslations("customer");
  const { enrichedBuses, routes, stops } = useFleet();
  const [selectedRouteId, setSelectedRouteId] = useState<string | null>(null);

  const visibleBuses = selectedRouteId
    ? enrichedBuses.filter((b) => b.routeId === selectedRouteId)
    : enrichedBuses;

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{t("fleetMapTitle")}</h1>
        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            variant={selectedRouteId === null ? "default" : "outline"}
            onClick={() => setSelectedRouteId(null)}
          >
            {tCust("allRoutes")}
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
        selectedRouteId={selectedRouteId}
        heightClassName="h-[580px]"
      />
    </div>
  );
}
