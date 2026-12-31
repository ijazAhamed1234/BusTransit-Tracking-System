"use client";

import React from "react";
import { useLocale, useTranslations } from "next-intl";
import { Download } from "lucide-react";
import { useFleet } from "@/context/fleet-context";
import { useToast } from "@/context/toast-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Locale } from "@/types";

export default function AdminReportsPage() {
  const locale = useLocale() as Locale;
  const t = useTranslations("admin");
  const { enrichedBuses } = useFleet();
  const { toast } = useToast();

  const exportCsv = () => {
    const header = [
      "Bus ID",
      "Bus Number",
      "Registration",
      "Route",
      "Status",
      "Speed (km/h)",
      "Latitude",
      "Longitude",
    ];
    const rows = enrichedBuses.map((b) => [
      b.busId,
      b.busNumber,
      b.registrationNumber,
      b.route?.name[locale] || b.routeId,
      b.status,
      String(b.location.speed),
      String(b.location.latitude),
      String(b.location.longitude),
    ]);

    const csv = [header, ...rows]
      .map((r) => r.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `smartbus-fleet-report-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ type: "success", title: t("exportReport") });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{t("reportsTitle")}</h1>
        <Button onClick={exportCsv}>
          <Download className="h-4 w-4" />
          {t("exportReport")}
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t("overviewTitle")}</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground space-y-2">
          <p>Total active fleet records ready for export: {enrichedBuses.length}</p>
          <p>
            Click <strong>{t("exportReport")}</strong> to download a UTF-8 CSV
            snapshot of all current buses, routes, statuses, and coordinates.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
