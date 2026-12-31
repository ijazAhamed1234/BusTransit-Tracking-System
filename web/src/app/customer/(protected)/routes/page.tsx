"use client";

import React from "react";
import { useLocale, useTranslations } from "next-intl";
import { Route, Clock, MapPin } from "lucide-react";
import { useFleet } from "@/context/fleet-context";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { Locale } from "@/types";

export default function CustomerRoutesPage() {
  const locale = useLocale() as Locale;
  const tNav = useTranslations("nav");
  const tCust = useTranslations("customer");
  const tCommon = useTranslations("common");
  const { routes, stops, enrichedBuses } = useFleet();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{tNav("routes")}</h1>
        <p className="text-sm text-muted-foreground">{tCust("demoDataBadge")}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {routes.map((route) => {
          const routeStops = route.stopIds
            .map((id) => stops.find((s) => s.stopId === id))
            .filter(Boolean);
          const activeCount = enrichedBuses.filter(
            (b) => b.routeId === route.routeId && b.status !== "offline"
          ).length;

          return (
            <Card key={route.routeId}>
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-3 w-3 rounded-full shrink-0"
                      style={{ backgroundColor: route.color }}
                    />
                    <CardTitle>
                      {route.routeNumber} — {route.name[locale]}
                    </CardTitle>
                  </div>
                  <Badge variant="success">
                    {activeCount} {tCommon("active")}
                  </Badge>
                </div>
                <CardDescription>
                  {route.origin[locale]} → {route.destination[locale]}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <Route className="h-3.5 w-3.5" />
                    {route.distanceKm} km
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />~{route.estimatedDurationMin}{" "}
                    {tCommon("mins")}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" />
                    {routeStops.length} {tCust("stopsCount")}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-border">
                  {routeStops.map((st, idx) => (
                    <React.Fragment key={st!.stopId}>
                      <span className="text-xs px-2 py-0.5 rounded bg-background border border-border">
                        {st!.name[locale]}
                      </span>
                      {idx < routeStops.length - 1 && (
                        <span className="text-muted-foreground text-xs">→</span>
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
