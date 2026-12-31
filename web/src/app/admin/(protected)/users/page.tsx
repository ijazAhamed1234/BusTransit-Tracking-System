"use client";

import React from "react";
import { useLocale, useTranslations } from "next-intl";
import { useFleet } from "@/context/fleet-context";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { formatRelativeTime } from "@/lib/utils";
import type { Locale } from "@/types";

export default function AdminUsersPage() {
  const locale = useLocale() as Locale;
  const t = useTranslations("admin");
  const { users } = useFleet();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{t("usersTitle")}</h1>
      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-border text-xs text-muted-foreground bg-background/50">
                <th className="py-3 px-4">Name</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Preferences</th>
                <th className="py-3 px-4">Last Login</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {users.map((u) => (
                <tr key={u.uid} className="hover:bg-background/60">
                  <td className="py-3 px-4 font-medium">{u.displayName}</td>
                  <td className="py-3 px-4 text-muted-foreground">{u.email}</td>
                  <td className="py-3 px-4">
                    <Badge variant={u.role === "admin" ? "ai" : "default"}>
                      {u.role}
                    </Badge>
                  </td>
                  <td className="py-3 px-4 text-xs uppercase">
                    {u.preferences.language} / {u.preferences.theme}
                  </td>
                  <td className="py-3 px-4 text-xs text-muted-foreground">
                    {u.lastLoginAt
                      ? formatRelativeTime(u.lastLoginAt, locale)
                      : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
