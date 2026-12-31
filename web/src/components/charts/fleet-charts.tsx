"use client";

import React from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { useTranslations } from "next-intl";
import { HOURLY_FLEET_ACTIVITY } from "@/lib/mock/coimbatore-data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function FleetCharts({
  onlineCount,
  delayedCount,
  offlineCount,
}: {
  onlineCount: number;
  delayedCount: number;
  offlineCount: number;
}) {
  const t = useTranslations("admin");
  const tCommon = useTranslations("common");

  const statusData = [
    {
      name: tCommon("online"),
      value: onlineCount,
      color: "var(--success)",
    },
    {
      name: tCommon("delayed"),
      value: delayedCount,
      color: "var(--warning)",
    },
    {
      name: tCommon("offline"),
      value: offlineCount,
      color: "var(--error)",
    },
  ].filter((d) => d.value > 0);

  const totalCount = onlineCount + delayedCount + offlineCount;

  const tooltipStyle: React.CSSProperties = {
    backgroundColor: "var(--card)",
    borderColor: "var(--border)",
    borderWidth: "1px",
    borderRadius: "10px",
    color: "var(--foreground)",
    fontSize: "12px",
    boxShadow: "0 10px 25px -5px rgb(0 0 0 / 0.15)",
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card>
        <CardHeader className="pb-2">
          <CardTitle>{t("fleetActivityChart")}</CardTitle>
        </CardHeader>
        <CardContent className="h-68 pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={HOURLY_FLEET_ACTIVITY}
              margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
            >
              <CartesianGrid
                vertical={false}
                strokeDasharray="3 3"
                stroke="var(--border)"
                strokeOpacity={0.7}
              />
              <XAxis
                dataKey="hour"
                stroke="var(--muted-foreground)"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                dy={6}
              />
              <YAxis
                stroke="var(--muted-foreground)"
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                cursor={{ fill: "var(--border)", opacity: 0.25 }}
                contentStyle={tooltipStyle}
                itemStyle={{ color: "var(--foreground)", fontWeight: 600 }}
                labelStyle={{ color: "var(--muted-foreground)", marginBottom: 2 }}
              />
              <Bar
                dataKey="trips"
                fill="var(--primary)"
                radius={[6, 6, 0, 0]}
                maxBarSize={36}
              />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle>{t("statusDistribution")}</CardTitle>
        </CardHeader>
        <CardContent className="h-68 pt-2 flex flex-col justify-between">
          <div className="relative flex-1 min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={56}
                  outerRadius={82}
                  paddingAngle={4}
                  cornerRadius={4}
                  stroke="none"
                >
                  {statusData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={tooltipStyle}
                  itemStyle={{ color: "var(--foreground)", fontWeight: 600 }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-bold tabular-nums text-foreground">
                {totalCount}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-2 border-t border-border/60">
            {statusData.map((entry) => (
              <div
                key={entry.name}
                className="flex items-center gap-2 text-xs text-muted-foreground"
              >
                <span
                  className="h-2.5 w-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: entry.color }}
                />
                <span>{entry.name}</span>
                <span className="font-semibold text-foreground tabular-nums">
                  {entry.value}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
