"use client";

import React, { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { useFleet } from "@/context/fleet-context";
import { useToast } from "@/context/toast-context";
import { routeFormSchema } from "@/lib/validation/schemas";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { BusRoute, Locale } from "@/types";

export default function AdminRoutesPage() {
  const locale = useLocale() as Locale;
  const t = useTranslations("admin");
  const tCommon = useTranslations("common");
  const tNav = useTranslations("nav");
  const { toast } = useToast();
  const { routes, addRoute, updateRoute, deleteRoute } = useFleet();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<BusRoute | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const [formState, setFormState] = useState({
    routeNumber: "",
    nameEn: "",
    nameTa: "",
    originEn: "",
    originTa: "",
    destinationEn: "",
    destinationTa: "",
    distanceKm: "5.0",
    estimatedDurationMin: "20",
    active: true,
  });

  const openAdd = () => {
    setEditing(null);
    setFormError(null);
    setFormState({
      routeNumber: "",
      nameEn: "",
      nameTa: "",
      originEn: "",
      originTa: "",
      destinationEn: "",
      destinationTa: "",
      distanceKm: "5.0",
      estimatedDurationMin: "20",
      active: true,
    });
    setModalOpen(true);
  };

  const openEdit = (r: BusRoute) => {
    setEditing(r);
    setFormError(null);
    setFormState({
      routeNumber: r.routeNumber,
      nameEn: r.name.en,
      nameTa: r.name.ta,
      originEn: r.origin.en,
      originTa: r.origin.ta,
      destinationEn: r.destination.en,
      destinationTa: r.destination.ta,
      distanceKm: String(r.distanceKm),
      estimatedDurationMin: String(r.estimatedDurationMin),
      active: r.active,
    });
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = routeFormSchema.safeParse(formState);
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message || "Invalid route data");
      return;
    }

    const payload = {
      routeNumber: parsed.data.routeNumber,
      name: { en: parsed.data.nameEn, ta: parsed.data.nameTa },
      origin: { en: parsed.data.originEn, ta: parsed.data.originTa },
      destination: {
        en: parsed.data.destinationEn,
        ta: parsed.data.destinationTa,
      },
      distanceKm: parsed.data.distanceKm,
      estimatedDurationMin: parsed.data.estimatedDurationMin,
      active: parsed.data.active,
    };

    if (editing) {
      updateRoute({ ...editing, ...payload });
      toast({ type: "success", title: tCommon("updated") });
    } else {
      addRoute({
        ...payload,
        stopIds: ["STOP001", "STOP004"],
        polyline: [
          [11.0168, 76.9674],
          [10.9901, 76.9618],
        ],
        color: "#2563EB",
      });
      toast({ type: "success", title: tCommon("created") });
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{tNav("routeManagement")}</h1>
        <Button onClick={openAdd}>
          <Plus className="h-4 w-4" />
          {t("addRoute")}
        </Button>
      </div>

      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-border text-xs text-muted-foreground bg-background/50">
                <th className="py-3 px-4">{t("routeNumber")}</th>
                <th className="py-3 px-4">{t("route")}</th>
                <th className="py-3 px-4">{t("distance")}</th>
                <th className="py-3 px-4">{t("duration")}</th>
                <th className="py-3 px-4">{tCommon("status")}</th>
                <th className="py-3 px-4 text-right">{tCommon("actions")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {routes.map((route) => (
                <tr key={route.routeId} className="hover:bg-background/60">
                  <td className="py-3 px-4 font-semibold">
                    {route.routeNumber}
                  </td>
                  <td className="py-3 px-4">
                    <p className="font-medium">{route.name[locale]}</p>
                    <p className="text-xs text-muted-foreground">
                      {route.origin[locale]} → {route.destination[locale]}
                    </p>
                  </td>
                  <td className="py-3 px-4">{route.distanceKm} km</td>
                  <td className="py-3 px-4">
                    {route.estimatedDurationMin} {tCommon("min")}
                  </td>
                  <td className="py-3 px-4">
                    <Badge variant={route.active ? "success" : "neutral"}>
                      {route.active ? tCommon("active") : tCommon("inactive")}
                    </Badge>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex items-center gap-1">
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => openEdit(route)}
                        aria-label={t("editRoute")}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => setDeleteId(route.routeId)}
                        aria-label={t("deleteRoute")}
                        className="text-error hover:text-error"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <Dialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? t("editRoute") : t("addRoute")}
      >
        <form onSubmit={handleSave} className="space-y-3">
          {formError && (
            <p className="text-xs text-error bg-error/10 p-2 rounded-[8px]">
              {formError}
            </p>
          )}
          <div className="grid grid-cols-3 gap-2">
            <div className="space-y-1">
              <label className="text-xs font-medium">{t("routeNumber")}</label>
              <Input
                value={formState.routeNumber}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, routeNumber: e.target.value }))
                }
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium">{t("distance")}</label>
              <Input
                type="number"
                step="0.1"
                value={formState.distanceKm}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, distanceKm: e.target.value }))
                }
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium">{t("duration")}</label>
              <Input
                type="number"
                value={formState.estimatedDurationMin}
                onChange={(e) =>
                  setFormState((s) => ({
                    ...s,
                    estimatedDurationMin: e.target.value,
                  }))
                }
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="text-xs font-medium">{t("routeNameEn")}</label>
              <Input
                value={formState.nameEn}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, nameEn: e.target.value }))
                }
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium">{t("routeNameTa")}</label>
              <Input
                value={formState.nameTa}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, nameTa: e.target.value }))
                }
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="text-xs font-medium">{t("origin")} (EN)</label>
              <Input
                value={formState.originEn}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, originEn: e.target.value }))
                }
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium">{t("origin")} (TA)</label>
              <Input
                value={formState.originTa}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, originTa: e.target.value }))
                }
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="text-xs font-medium">
                {t("destination")} (EN)
              </label>
              <Input
                value={formState.destinationEn}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, destinationEn: e.target.value }))
                }
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium">
                {t("destination")} (TA)
              </label>
              <Input
                value={formState.destinationTa}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, destinationTa: e.target.value }))
                }
                required
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setModalOpen(false)}
            >
              {tCommon("cancel")}
            </Button>
            <Button type="submit">{tCommon("save")}</Button>
          </div>
        </form>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        title={t("deleteRoute")}
        description={t("confirmDelete")}
        onConfirm={() => {
          if (deleteId) {
            deleteRoute(deleteId);
            toast({ type: "success", title: tCommon("deleted") });
          }
        }}
      />
    </div>
  );
}
