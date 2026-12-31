"use client";

import React, { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Plus, Pencil, Trash2, Search } from "lucide-react";
import { useFleet } from "@/context/fleet-context";
import { useToast } from "@/context/toast-context";
import { busFormSchema } from "@/lib/validation/schemas";
import { StatusBadge } from "@/components/common/status-badge";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import type { Bus, Locale } from "@/types";

export default function AdminBusesPage() {
  const locale = useLocale() as Locale;
  const t = useTranslations("admin");
  const tCommon = useTranslations("common");
  const tNav = useTranslations("nav");
  const { toast } = useToast();
  const { enrichedBuses, routes, devices, addBus, updateBus, deleteBus } =
    useFleet();

  const [query, setQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Bus | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const [formState, setFormState] = useState({
    busNumber: "",
    registrationNumber: "",
    routeId: "R001",
    deviceId: "DEV001",
    capacity: "50",
    driverName: "",
    active: true,
  });
  const [formError, setFormError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return enrichedBuses;
    return enrichedBuses.filter(
      (b) =>
        b.busNumber.toLowerCase().includes(q) ||
        b.registrationNumber.toLowerCase().includes(q) ||
        b.driverName.toLowerCase().includes(q)
    );
  }, [enrichedBuses, query]);

  const openAdd = () => {
    setEditing(null);
    setFormError(null);
    setFormState({
      busNumber: "",
      registrationNumber: "",
      routeId: routes[0]?.routeId || "R001",
      deviceId: devices[0]?.deviceId || "DEV001",
      capacity: "50",
      driverName: "",
      active: true,
    });
    setModalOpen(true);
  };

  const openEdit = (bus: Bus) => {
    setEditing(bus);
    setFormError(null);
    setFormState({
      busNumber: bus.busNumber,
      registrationNumber: bus.registrationNumber,
      routeId: bus.routeId,
      deviceId: bus.deviceId,
      capacity: String(bus.capacity),
      driverName: bus.driverName,
      active: bus.active,
    });
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = busFormSchema.safeParse(formState);
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message || "Invalid bus details");
      return;
    }

    if (editing) {
      updateBus({ ...editing, ...parsed.data });
      toast({ type: "success", title: tCommon("updated") });
    } else {
      addBus(parsed.data);
      toast({ type: "success", title: tCommon("created") });
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{tNav("buses")}</h1>
        <Button onClick={openAdd}>
          <Plus className="h-4 w-4" />
          {t("addBus")}
        </Button>
      </div>

      <div className="relative max-w-md">
        <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <Input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={`${tCommon("search")}...`}
          className="pl-9"
        />
      </div>

      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-border text-xs text-muted-foreground bg-background/50">
                <th className="py-3 px-4">{t("busNumber")}</th>
                <th className="py-3 px-4">{t("registrationNumber")}</th>
                <th className="py-3 px-4">{t("route")}</th>
                <th className="py-3 px-4">{t("driverName")}</th>
                <th className="py-3 px-4">{t("capacity")}</th>
                <th className="py-3 px-4">{tCommon("status")}</th>
                <th className="py-3 px-4 text-right">{tCommon("actions")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="py-8 text-center text-muted-foreground"
                  >
                    {tCommon("noResults")}
                  </td>
                </tr>
              ) : (
                filtered.map((bus) => (
                  <tr key={bus.busId} className="hover:bg-background/60">
                    <td className="py-3 px-4 font-semibold">{bus.busNumber}</td>
                    <td className="py-3 px-4 text-muted-foreground">
                      {bus.registrationNumber}
                    </td>
                    <td className="py-3 px-4">
                      {bus.route?.name[locale] || bus.routeId}
                    </td>
                    <td className="py-3 px-4">{bus.driverName}</td>
                    <td className="py-3 px-4">{bus.capacity}</td>
                    <td className="py-3 px-4">
                      <StatusBadge status={bus.status} />
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => openEdit(bus)}
                          aria-label={t("editBus")}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => setDeleteId(bus.busId)}
                          aria-label={t("deleteBus")}
                          className="text-error hover:text-error"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <Dialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? t("editBus") : t("addBus")}
      >
        <form onSubmit={handleSave} className="space-y-4">
          {formError && (
            <p className="text-xs text-error bg-error/10 p-2 rounded-[8px]">
              {formError}
            </p>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-medium">{t("busNumber")}</label>
              <Input
                value={formState.busNumber}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, busNumber: e.target.value }))
                }
                placeholder="SB-109F"
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium">
                {t("registrationNumber")}
              </label>
              <Input
                value={formState.registrationNumber}
                onChange={(e) =>
                  setFormState((s) => ({
                    ...s,
                    registrationNumber: e.target.value,
                  }))
                }
                placeholder="TN-38-N-4999"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-medium">{t("route")}</label>
              <select
                value={formState.routeId}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, routeId: e.target.value }))
                }
                className="flex h-10 w-full rounded-[8px] border border-border bg-card px-3 text-sm"
              >
                {routes.map((r) => (
                  <option key={r.routeId} value={r.routeId}>
                    {r.routeNumber} — {r.name[locale]}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium">{t("device")}</label>
              <select
                value={formState.deviceId}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, deviceId: e.target.value }))
                }
                className="flex h-10 w-full rounded-[8px] border border-border bg-card px-3 text-sm"
              >
                {devices.map((d) => (
                  <option key={d.deviceId} value={d.deviceId}>
                    {d.deviceId} ({d.serialNumber})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-medium">{t("driverName")}</label>
              <Input
                value={formState.driverName}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, driverName: e.target.value }))
                }
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium">{t("capacity")}</label>
              <Input
                type="number"
                value={formState.capacity}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, capacity: e.target.value }))
                }
                required
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={formState.active}
              onChange={(e) =>
                setFormState((s) => ({ ...s, active: e.target.checked }))
              }
            />
            {tCommon("active")}
          </label>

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
        title={t("deleteBus")}
        description={t("confirmDelete")}
        onConfirm={() => {
          if (deleteId) {
            deleteBus(deleteId);
            toast({ type: "success", title: tCommon("deleted") });
          }
        }}
      />
    </div>
  );
}
