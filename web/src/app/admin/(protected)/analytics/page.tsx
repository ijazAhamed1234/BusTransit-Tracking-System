"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { Sparkles } from "lucide-react";
import { useFleet } from "@/context/fleet-context";
import { FleetCharts } from "@/components/charts/fleet-charts";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function AdminAnalyticsPage() {
  const t = useTranslations("admin");
  const { enrichedBuses } = useFleet();

  const onlineCount = enrichedBuses.filter((b) => b.status === "online").length;
  const delayedCount = enrichedBuses.filter(
    (b) => b.status === "delayed"
  ).length;
  const offlineCount = enrichedBuses.filter(
    (b) => b.status === "offline"
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{t("analyticsTitle")}</h1>
          <p className="text-sm text-muted-foreground">
            Simulated fleet analytics & conventional ETA/delay heuristics
            (FastAPI + Scikit-learn integration planned in ai/)
          </p>
        </div>
        <Badge variant="ai">
          <Sparkles className="h-3.5 w-3.5" />
          Demo Heuristics
        </Badge>
      </div>

      <FleetCharts
        onlineCount={onlineCount}
        delayedCount={delayedCount}
        offlineCount={offlineCount}
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">ETA Model Status</CardTitle>
            <CardDescription>Source: conventional_demo</CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Using Haversine distance + live speed estimation until ML regression
            is deployed in <code className="text-foreground">ai/</code>.
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Delay Risk Detection</CardTitle>
            <CardDescription>Threshold: &lt; 10 km/h</CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Currently flagging {delayedCount} bus(es) with congestion or low
            corridor speed.
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">GPS Anomaly Watch</CardTitle>
            <CardDescription>Offline threshold: 30s</CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            {offlineCount} unit(s) currently silent beyond the telemetry
            heartbeat window.
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
