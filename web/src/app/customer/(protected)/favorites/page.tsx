"use client";

import React from "react";
import { useLocale, useTranslations } from "next-intl";
import { Star, Gauge, MapPin } from "lucide-react";
import { useFleet } from "@/context/fleet-context";
import { StatusBadge } from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { Locale } from "@/types";

export default function CustomerFavoritesPage() {
  const locale = useLocale() as Locale;
  const t = useTranslations("customer");
  const tCommon = useTranslations("common");
  const { enrichedBuses, favoriteBusIds, toggleFavorite } = useFleet();

  const favBuses = enrichedBuses.filter((b) => favoriteBusIds.includes(b.busId));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{t("favoriteBuses")}</h1>
        <p className="text-sm text-muted-foreground">{t("demoDataBadge")}</p>
      </div>

      {favBuses.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center space-y-2">
            <Star className="h-8 w-8 text-muted-foreground mx-auto" />
            <p className="text-sm text-muted-foreground">{t("noFavorites")}</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {favBuses.map((bus) => (
            <Card key={bus.busId}>
              <CardHeader className="pb-2 flex flex-row items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <CardTitle>{bus.busNumber}</CardTitle>
                    <StatusBadge status={bus.status} />
                  </div>
                  <CardDescription className="mt-1">
                    {bus.route?.name[locale]}
                  </CardDescription>
                </div>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => toggleFavorite(bus.busId)}
                  aria-label={t("removeFavorite")}
                >
                  <Star className="h-4 w-4 fill-warning text-warning" />
                </Button>
              </CardHeader>
              <CardContent className="flex items-center justify-between text-xs text-muted-foreground pt-2">
                <span className="inline-flex items-center gap-1">
                  <Gauge className="h-3.5 w-3.5" />
                  {bus.location.speed} {tCommon("kmh")}
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" />
                  {bus.nextStop?.name[locale] || "—"} (
                  {bus.etaMinutes !== undefined
                    ? `~${bus.etaMinutes} ${tCommon("min")}`
                    : "—"}
                  )
                </span>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
