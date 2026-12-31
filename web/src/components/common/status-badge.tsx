"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import type { BusStatus } from "@/types";

export function StatusBadge({ status }: { status: BusStatus }) {
  const t = useTranslations("common");

  const variantMap: Record<BusStatus, "success" | "error" | "warning"> = {
    online: "success",
    offline: "error",
    delayed: "warning",
  };

  return (
    <Badge variant={variantMap[status]}>
      <span
        className="h-1.5 w-1.5 rounded-full bg-current"
        aria-hidden="true"
      />
      {t(status)}
    </Badge>
  );
}
