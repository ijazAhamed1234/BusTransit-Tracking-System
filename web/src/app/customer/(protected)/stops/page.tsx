"use client";

import React, { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { LocateFixed, MapPin } from "lucide-react";
import { useFleet } from "@/context/fleet-context";
import { calculateDistanceKm } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { Locale } from "@/types";

export default function CustomerStopsPage() {
  const locale = useLocale() as Locale;
  const t = useTranslations("customer");
  const tNav = useTranslations("nav");
  const { stops } = useFleet();

  const [userCoords, setUserCoords] = useState<[number, number] | null>(null);
  const [locError, setLocError] = useState<string | null>(null);

  const handleRequestLocation = () => {
    setLocError(null);
    if (!navigator.geolocation) {
      setLocError(t("locationDenied"));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserCoords([pos.coords.latitude, pos.coords.longitude]);
      },
      () => {
        setLocError(t("locationDenied"));
      },
      { enableHighAccuracy: false, timeout: 8000 }
    );
  };

  const sortedStops = useMemo(() => {
    return stops
      .map((stop) => ({
        ...stop,
        distanceKm: userCoords
          ? calculateDistanceKm(
              userCoords[0],
              userCoords[1],
              stop.latitude,
              stop.longitude
            )
          : null,
      }))
      .sort((a, b) => {
        if (a.distanceKm !== null && b.distanceKm !== null) {
          return a.distanceKm - b.distanceKm;
        }
        return 0;
      });
  }, [stops, userCoords]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{tNav("stops")}</h1>
          <p className="text-sm text-muted-foreground">{t("nearbyStops")}</p>
        </div>
        <Button onClick={handleRequestLocation} variant="outline">
          <LocateFixed className="h-4 w-4" />
          {t("requestLocation")}
        </Button>
      </div>

      {locError && (
        <div className="rounded-[8px] border border-warning/40 bg-warning/10 px-4 py-2.5 text-xs text-warning">
          {locError}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {sortedStops.map((stop) => (
          <Card key={stop.stopId}>
            <CardHeader className="pb-2">
              <div className="flex items-start justify-between gap-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-primary shrink-0" />
                  {stop.name[locale]}
                </CardTitle>
                {stop.distanceKm !== null && (
                  <span className="text-xs font-semibold text-primary shrink-0">
                    {stop.distanceKm.toFixed(1)} km
                  </span>
                )}
              </div>
              {stop.address && (
                <CardDescription>{stop.address[locale]}</CardDescription>
              )}
            </CardHeader>
            <CardContent className="text-xs text-muted-foreground">
              {stop.latitude.toFixed(4)}, {stop.longitude.toFixed(4)}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
