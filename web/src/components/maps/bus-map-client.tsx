"use client";

import React, { useEffect, useMemo } from "react";
import L from "leaflet";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  CircleMarker,
  useMap,
} from "react-leaflet";
import { useLocale, useTranslations } from "next-intl";
import "leaflet/dist/leaflet.css";
import { APP_CONFIG } from "@/lib/constants";
import { formatRelativeTime } from "@/lib/utils";
import type { BusRoute, EnrichedBus, Locale, Stop } from "@/types";

interface BusMapClientProps {
  buses: EnrichedBus[];
  routes: BusRoute[];
  stops: Stop[];
  selectedBusId?: string | null;
  selectedRouteId?: string | null;
  onSelectBus?: (busId: string) => void;
  heightClassName?: string;
}

function FitBoundsHelper({
  selectedRoute,
  selectedBus,
}: {
  selectedRoute?: BusRoute;
  selectedBus?: EnrichedBus;
}) {
  const map = useMap();

  useEffect(() => {
    if (selectedRoute && selectedRoute.polyline.length >= 2) {
      const bounds = L.latLngBounds(
        selectedRoute.polyline.map(([lat, lng]) => [lat, lng] as [number, number])
      );
      map.fitBounds(bounds, { padding: [40, 40] });
    } else if (selectedBus) {
      map.setView(
        [selectedBus.location.latitude, selectedBus.location.longitude],
        14,
        { animate: true }
      );
    }
  }, [map, selectedRoute, selectedBus]);

  return null;
}

function createBusIcon(busNumber: string, status: EnrichedBus["status"], selected: boolean) {
  const bg =
    status === "online"
      ? "#15803D"
      : status === "delayed"
      ? "#B45309"
      : "#DC2626";
  const ring = selected ? "box-shadow: 0 0 0 3px #2563EB, 0 4px 10px rgba(0,0,0,0.35);" : "box-shadow: 0 2px 6px rgba(0,0,0,0.3);";

  return L.divIcon({
    className: "smartbus-marker",
    html: `<div style="background:${bg};color:#fff;padding:4px 8px;border-radius:8px;font-size:11px;font-weight:700;white-space:nowrap;border:2px solid #fff;${ring}">${busNumber}</div>`,
    iconSize: [72, 28],
    iconAnchor: [36, 14],
  });
}

export default function BusMapClient({
  buses,
  routes,
  stops,
  selectedBusId,
  selectedRouteId,
  onSelectBus,
  heightClassName = "h-[440px]",
}: BusMapClientProps) {
  const locale = useLocale() as Locale;
  const t = useTranslations("customer");
  const tCommon = useTranslations("common");

  const selectedRoute = useMemo(
    () => routes.find((r) => r.routeId === selectedRouteId),
    [routes, selectedRouteId]
  );

  const selectedBus = useMemo(
    () => buses.find((b) => b.busId === selectedBusId),
    [buses, selectedBusId]
  );

  const visibleRoutes = selectedRouteId
    ? routes.filter((r) => r.routeId === selectedRouteId)
    : routes;

  const visibleStops = useMemo(() => {
    if (!selectedRoute) return stops;
    return stops.filter((s) => selectedRoute.stopIds.includes(s.stopId));
  }, [stops, selectedRoute]);

  return (
    <div className={`relative w-full overflow-hidden rounded-[12px] border border-border ${heightClassName}`}>
      <MapContainer
        center={APP_CONFIG.mapDefaultCenter}
        zoom={APP_CONFIG.mapDefaultZoom}
        className="h-full w-full"
        scrollWheelZoom
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <FitBoundsHelper selectedRoute={selectedRoute} selectedBus={selectedBus} />

        {visibleRoutes.map((route) => (
          <Polyline
            key={route.routeId}
            positions={route.polyline}
            pathOptions={{
              color: route.color,
              weight: selectedRouteId === route.routeId ? 5 : 3.5,
              opacity: 0.8,
            }}
          />
        ))}

        {visibleStops.map((stop) => (
          <CircleMarker
            key={stop.stopId}
            center={[stop.latitude, stop.longitude]}
            radius={6}
            pathOptions={{
              color: "#0F172A",
              fillColor: "#FFFFFF",
              fillOpacity: 1,
              weight: 2,
            }}
          >
            <Popup>
              <div className="text-xs space-y-0.5">
                <p className="font-semibold text-slate-900">
                  {stop.name[locale]}
                </p>
                <p className="text-slate-500">
                  {stop.latitude.toFixed(4)}, {stop.longitude.toFixed(4)}
                </p>
              </div>
            </Popup>
          </CircleMarker>
        ))}

        {buses.map((bus) => (
          <Marker
            key={bus.busId}
            position={[bus.location.latitude, bus.location.longitude]}
            icon={createBusIcon(
              bus.busNumber,
              bus.status,
              bus.busId === selectedBusId
            )}
            eventHandlers={{
              click: () => onSelectBus?.(bus.busId),
            }}
          >
            <Popup>
              <div className="text-xs space-y-1 min-w-[160px]">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-900">{bus.busNumber}</span>
                  <span className="uppercase text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">
                    {tCommon(bus.status)}
                  </span>
                </div>
                {bus.route && (
                  <p className="text-slate-700">{bus.route.name[locale]}</p>
                )}
                <p className="text-slate-600">
                  {t("currentSpeed")}: {bus.location.speed} {tCommon("kmh")}
                </p>
                {bus.etaMinutes !== undefined && bus.nextStop && (
                  <p className="text-blue-700 font-medium">
                    {bus.nextStop.name[locale]}: ~{bus.etaMinutes} {tCommon("min")}
                  </p>
                )}
                <p className="text-[10px] text-slate-400">
                  {formatRelativeTime(bus.location.timestamp, locale)}
                </p>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
