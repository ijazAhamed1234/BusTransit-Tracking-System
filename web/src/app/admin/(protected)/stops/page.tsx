"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { useFleet } from "@/context/fleet-context";
import { useToast } from "@/context/toast-context";
import { stopFormSchema } from "@/lib/validation/schemas";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import type { Stop } from "@/types";

export default function AdminStopsPage() {
  const t = useTranslations("admin");
  const tCommon = useTranslations("common");
  const tNav = useTranslations("nav");
  const { toast } = useToast();
  const { stops, addStop, updateStop, deleteStop } = useFleet();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Stop | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const [formState, setFormState] = useState({
    nameEn: "",
    nameTa: "",
    latitude: "11.0168",
    longitude: "76.9558",
  });

  const openAdd = () => {
    setEditing(null);
    setFormError(null);
    setFormState({
      nameEn: "",
      nameTa: "",
      latitude: "11.0168",
      longitude: "76.9558",
    });
    setModalOpen(true);
  };

  const openEdit = (stop: Stop) => {
    setEditing(stop);
    setFormError(null);
    setFormState({
      nameEn: stop.name.en,
      nameTa: stop.name.ta,
      latitude: String(stop.latitude),
      longitude: String(stop.longitude),
    });
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = stopFormSchema.safeParse(formState);
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message || "Invalid stop details");
      return;
    }

    const payload = {
      name: { en: parsed.data.nameEn, ta: parsed.data.nameTa },
      latitude: parsed.data.latitude,
      longitude: parsed.data.longitude,
    };

    if (editing) {
      updateStop({ ...editing, ...payload });
      toast({ type: "success", title: tCommon("updated") });
    } else {
      addStop(payload);
      toast({ type: "success", title: tCommon("created") });
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{tNav("stopManagement")}</h1>
        <Button onClick={openAdd}>
          <Plus className="h-4 w-4" />
          {t("addStop")}
        </Button>
      </div>

      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-border text-xs text-muted-foreground bg-background/50">
                <th className="py-3 px-4">ID</th>
                <th className="py-3 px-4">{t("stopNameEn")}</th>
                <th className="py-3 px-4">{t("stopNameTa")}</th>
                <th className="py-3 px-4">{t("latitude")}</th>
                <th className="py-3 px-4">{t("longitude")}</th>
                <th className="py-3 px-4 text-right">{tCommon("actions")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {stops.map((stop) => (
                <tr key={stop.stopId} className="hover:bg-background/60">
                  <td className="py-3 px-4 text-xs font-mono text-muted-foreground">
                    {stop.stopId}
                  </td>
                  <td className="py-3 px-4 font-medium">{stop.name.en}</td>
                  <td className="py-3 px-4">{stop.name.ta}</td>
                  <td className="py-3 px-4 font-mono text-xs">
                    {stop.latitude.toFixed(4)}
                  </td>
                  <td className="py-3 px-4 font-mono text-xs">
                    {stop.longitude.toFixed(4)}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex items-center gap-1">
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => openEdit(stop)}
                        aria-label={t("editStop")}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => setDeleteId(stop.stopId)}
                        aria-label={t("deleteStop")}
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
        title={editing ? t("editStop") : t("addStop")}
      >
        <form onSubmit={handleSave} className="space-y-4">
          {formError && (
            <p className="text-xs text-error bg-error/10 p-2 rounded-[8px]">
              {formError}
            </p>
          )}
          <div className="space-y-1">
            <label className="text-xs font-medium">{t("stopNameEn")}</label>
            <Input
              value={formState.nameEn}
              onChange={(e) =>
                setFormState((s) => ({ ...s, nameEn: e.target.value }))
              }
              required
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium">{t("stopNameTa")}</label>
            <Input
              value={formState.nameTa}
              onChange={(e) =>
                setFormState((s) => ({ ...s, nameTa: e.target.value }))
              }
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-medium">{t("latitude")}</label>
              <Input
                type="number"
                step="0.0001"
                value={formState.latitude}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, latitude: e.target.value }))
                }
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium">{t("longitude")}</label>
              <Input
                type="number"
                step="0.0001"
                value={formState.longitude}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, longitude: e.target.value }))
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
        title={t("deleteStop")}
        description={t("confirmDelete")}
        onConfirm={() => {
          if (deleteId) {
            deleteStop(deleteId);
            toast({ type: "success", title: tCommon("deleted") });
          }
        }}
      />
    </div>
  );
}
