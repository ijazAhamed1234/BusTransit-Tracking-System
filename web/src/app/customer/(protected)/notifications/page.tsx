"use client";

import React from "react";
import { useLocale, useTranslations } from "next-intl";
import { Bell, CheckCheck } from "lucide-react";
import { useFleet } from "@/context/fleet-context";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { formatRelativeTime } from "@/lib/utils";
import type { Locale } from "@/types";

export default function CustomerNotificationsPage() {
  const locale = useLocale() as Locale;
  const t = useTranslations("customer");
  const tNav = useTranslations("nav");
  const { notifications, markAllNotificationsRead } = useFleet();

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{tNav("notifications")}</h1>
        <Button
          size="sm"
          variant="outline"
          onClick={markAllNotificationsRead}
        >
          <CheckCheck className="h-4 w-4" />
          {t("markAllRead")}
        </Button>
      </div>

      {notifications.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            {t("notificationsEmpty")}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <Card
              key={n.notificationId}
              className={n.read ? "opacity-80" : "border-primary/40"}
            >
              <CardContent className="p-4 flex items-start gap-3">
                <div className="h-9 w-9 rounded-[8px] bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <Bell className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold">{n.title[locale]}</p>
                    <Badge
                      variant={
                        n.type === "delay"
                          ? "warning"
                          : n.type === "arrival"
                          ? "success"
                          : "neutral"
                      }
                    >
                      {n.type}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {n.message[locale]}
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-2">
                    {formatRelativeTime(n.createdAt, locale)}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
