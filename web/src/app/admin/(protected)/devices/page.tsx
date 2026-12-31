"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { useFleet } from "@/context/fleet-context";
import { useToast } from "@/context/toast-context";
import { deviceFormSchema } from "@/lib/validation/schemas";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { GPSDevice } from "@/types";

export default function AdminDevicesPage() {
  const t = useTranslations("admin");
  const tCommon = useTranslations("common");
  const tNav = useTranslations("nav");
  const { toast } = useToast();
  const { devices, buses, addDevice, updateDevice, deleteDevice } = useFleet();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<GPSDevice | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const [formState, setFormState] = useState({
    serialNumber: "",
    busId: "BUS001",
    firmwareVersion: "v1.4.2",
    status: "connected" as GPSDevice["status"],
  });

  const openAdd = () => {
    setEditing(null);
    setFormError(null);
    setFormState({
      serialNumber: "",
      busId: buses[0]?.busId || "BUS001",
      firmwareVersion: "v1.4.2",
      status: "connected",
    });
    setModalOpen(true);
  };

  const openEdit = (d: GPSDevice) => {
    setEditing(d);
    setFormError(null);
    setFormState({
      serialNumber: d.serialNumber,
      busId: d.busId,
      firmwareVersion: d.firmwareVersion,
      status: d.status,
    });
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = deviceFormSchema.safeParse(formState);
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message || "Invalid device data");
      return;
    }

    if (editing) {
      updateDevice({ ...editing, ...parsed.data });
      toast({ type: "success", title: tCommon("updated") });
    } else {
      addDevice(parsed.data);
      toast({ type: "success", title: tCommon("created") });
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{tNav("devices")}</h1>
        <Button onClick={openAdd}>
          <Plus className="h-4 w-4" />
          {t("addDevice")}
        </Button>
      </div>

      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-border text-xs text-muted-foreground bg-background/50">
                <th className="py-3 px-4">ID</th>
                <th className="py-3 px-4">{t("serialNumber")}</th>
                <th className="py-3 px-4">{t("busNumber")}</th>
                <th className="py-3 px-4">{t("firmware")}</th>
                <th className="py-3 px-4">{t("signal")}</th>
                <th className="py-3 px-4">{t("battery")}</th>
                <th className="py-3 px-4">{tCommon("status")}</th>
                <th className="py-3 px-4 text-right">{tCommon("actions")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {devices.map((d) => (
                <tr key={d.deviceId} className="hover:bg-background/60">
                  <td className="py-3 px-4 font-mono text-xs">{d.deviceId}</td>
                  <td className="py-3 px-4 font-medium">{d.serialNumber}</td>
                  <td className="py-3 px-4">{d.busId}</td>
                  <td className="py-3 px-4 text-xs">{d.firmwareVersion}</td>
                  <td className="py-3 px-4">{d.signalStrength}%</td>
                  <td className="py-3 px-4">{d.batteryLevel}%</td>
                  <td className="py-3 px-4">
                    <Badge
                      variant={
                        d.status === "connected"
                          ? "success"
                          : d.status === "maintenance"
                          ? "warning"
                          : "error"
                      }
                    >
                      {tCommon(d.status)}
                    </Badge>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex items-center gap-1">
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => openEdit(d)}
                        aria-label={t("editDevice")}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => setDeleteId(d.deviceId)}
                        aria-label={t("deleteDevice")}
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
        title={editing ? t("editDevice") : t("addDevice")}
      >
        <form onSubmit={handleSave} className="space-y-4">
          {formError && (
            <p className="text-xs text-error bg-error/10 p-2 rounded-[8px]">
              {formError}
            </p>
          )}
          <div className="space-y-1">
            <label className="text-xs font-medium">{t("serialNumber")}</label>
            <Input
              value={formState.serialNumber}
              onChange={(e) =>
                setFormState((s) => ({ ...s, serialNumber: e.target.value }))
              }
              placeholder="ESP32-GPS-9009"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-medium">{t("busNumber")}</label>
              <select
                value={formState.busId}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, busId: e.target.value }))
                }
                className="flex h-10 w-full rounded-[8px] border border-border bg-card px-3 text-sm"
              >
                {buses.map((b) => (
                  <option key={b.busId} value={b.busId}>
                    {b.busNumber} ({b.busId})
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium">{tCommon("status")}</label>
              <select
                value={formState.status}
                onChange={(e) =>
                  setFormState((s) => ({
                    ...s,
                    status: e.target.value as GPSDevice["status"],
                  }))
                }
                className="flex h-10 w-full rounded-[8px] border border-border bg-card px-3 text-sm"
              >
                <option value="connected">{tCommon("connected")}</option>
                <option value="disconnected">{tCommon("disconnected")}</option>
                <option value="maintenance">{tCommon("maintenance")}</option>
              </select>
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium">{t("firmware")}</label>
            <Input
              value={formState.firmwareVersion}
              onChange={(e) =>
                setFormState((s) => ({
                  ...s,
                  firmwareVersion: e.target.value,
                }))
              }
              required
            />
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
        title={t("deleteDevice")}
        description={t("confirmDelete")}
        onConfirm={() => {
          if (deleteId) {
            deleteDevice(deleteId);
            toast({ type: "success", title: tCommon("deleted") });
          }
        }}
      />
    </div>
  );
}
