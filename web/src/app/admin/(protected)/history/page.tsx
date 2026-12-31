"use client";

import React, { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useFleet } from "@/context/fleet-context";
import { Card, CardContent } from "@/components/ui/card";
import { formatTime } from "@/lib/utils";
import type { Locale } from "@/types";

export default function AdminHistoryPage() {
  const locale = useLocale() as Locale;
  const t = useTranslations("admin");
  const tCommon = useTranslations("common");
  const { history, buses } = useFleet();
  const [busFilter, setBusFilter] = useState("all");

  const rows =
    busFilter === "all"
      ? history
      : history.filter((h) => h.busId === busFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{t("historyTitle")}</h1>
        <select
          value={busFilter}
          onChange={(e) => setBusFilter(e.target.value)}
          className="h-10 rounded-[8px] border border-border bg-card px-3 text-sm"
        >
          <option value="all">{tCommon("all")}</option>
          {buses.map((b) => (
            <option key={b.busId} value={b.busId}>
              {b.busNumber} ({b.busId})
            </option>
          ))}
        </select>
      </div>

      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-border text-xs text-muted-foreground bg-background/50">
                <th className="py-3 px-4">{t("busNumber")}</th>
                <th className="py-3 px-4">{t("latitude")}</th>
                <th className="py-3 px-4">{t("longitude")}</th>
                <th className="py-3 px-4">Speed</th>
                <th className="py-3 px-4">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="py-8 text-center text-muted-foreground"
                  >
                    Waiting for next 5-second telemetry cycle...
                  </td>
                </tr>
              ) : (
                rows.slice(0, 30).map((entry) => (
                  <tr key={entry.historyId} className="hover:bg-background/60">
                    <td className="py-2.5 px-4 font-medium">{entry.busId}</td>
                    <td className="py-2.5 px-4 font-mono text-xs">
                      {entry.latitude.toFixed(5)}
                    </td>
                    <td className="py-2.5 px-4 font-mono text-xs">
                      {entry.longitude.toFixed(5)}
                    </td>
                    <td className="py-2.5 px-4">
                      {entry.speed} {tCommon("kmh")}
                    </td>
                    <td className="py-2.5 px-4 text-xs text-muted-foreground">
                      {formatTime(entry.timestamp, locale)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
