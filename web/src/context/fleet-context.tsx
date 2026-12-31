"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { APP_CONFIG } from "@/lib/constants";
import {
  MOCK_ALERTS,
  MOCK_BUSES,
  MOCK_DEVICES,
  MOCK_INITIAL_LOCATIONS,
  MOCK_NOTIFICATIONS,
  MOCK_ROUTES,
  MOCK_SETTINGS,
  MOCK_STOPS,
  MOCK_USERS,
} from "@/lib/mock/coimbatore-data";
import {
  calculateDistanceKm,
  deriveBusStatus,
  estimateConventionalEtaMinutes,
} from "@/lib/utils";
import type {
  AppNotification,
  Bus,
  BusRoute,
  EnrichedBus,
  GPSDevice,
  LiveLocation,
  LocationHistoryEntry,
  Stop,
  SystemAlert,
  SystemSettings,
  UserProfile,
} from "@/types";

interface FleetContextValue {
  buses: Bus[];
  enrichedBuses: EnrichedBus[];
  routes: BusRoute[];
  stops: Stop[];
  devices: GPSDevice[];
  locations: Record<string, LiveLocation>;
  history: LocationHistoryEntry[];
  notifications: AppNotification[];
  alerts: SystemAlert[];
  users: UserProfile[];
  settings: SystemSettings;
  favoriteBusIds: string[];
  toggleFavorite: (busId: string) => void;
  markAllNotificationsRead: () => void;
  addBus: (bus: Omit<Bus, "busId">) => void;
  updateBus: (bus: Bus) => void;
  deleteBus: (busId: string) => void;
  addRoute: (route: Omit<BusRoute, "routeId">) => void;
  updateRoute: (route: BusRoute) => void;
  deleteRoute: (routeId: string) => void;
  addStop: (stop: Omit<Stop, "stopId">) => void;
  updateStop: (stop: Stop) => void;
  deleteStop: (stopId: string) => void;
  addDevice: (device: Omit<GPSDevice, "deviceId" | "lastHeartbeat" | "signalStrength" | "batteryLevel">) => void;
  updateDevice: (device: GPSDevice) => void;
  deleteDevice: (deviceId: string) => void;
  updateSettings: (next: SystemSettings) => void;
  resolveAlert: (alertId: string) => void;
}

const FleetContext = createContext<FleetContextValue | null>(null);

export function FleetProvider({ children }: { children: React.ReactNode }) {
  const [buses, setBuses] = useState<Bus[]>(MOCK_BUSES);
  const [routes, setRoutes] = useState<BusRoute[]>(MOCK_ROUTES);
  const [stops, setStops] = useState<Stop[]>(MOCK_STOPS);
  const [devices, setDevices] = useState<GPSDevice[]>(MOCK_DEVICES);
  const [locations, setLocations] = useState<Record<string, LiveLocation>>(
    MOCK_INITIAL_LOCATIONS
  );
  const [history, setHistory] = useState<LocationHistoryEntry[]>([]);
  const [notifications, setNotifications] =
    useState<AppNotification[]>(MOCK_NOTIFICATIONS);
  const [alerts, setAlerts] = useState<SystemAlert[]>(MOCK_ALERTS);
  const [users] = useState<UserProfile[]>(MOCK_USERS);
  const [settings, setSettings] = useState<SystemSettings>(MOCK_SETTINGS);
  const [favoriteBusIds, setFavoriteBusIds] = useState<string[]>(["BUS001"]);
  const [lastTick, setLastTick] = useState<number>(() => Date.now());

  // Track each active bus's progress along its route polyline
  const progressRef = useRef<Record<string, { index: number; direction: 1 | -1 }>>({
    BUS001: { index: 1, direction: 1 },
    BUS002: { index: 2, direction: 1 },
    BUS003: { index: 1, direction: 1 },
    BUS004: { index: 2, direction: 1 },
  });

  // Load persisted favorites on client
  useEffect(() => {
    queueMicrotask(() => {
      try {
        const saved = localStorage.getItem("smartbus_favorites");
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) setFavoriteBusIds(parsed);
        }
      } catch {
        // Ignore storage errors
      }
    });
  }, []);

  // Simulated 5-second GPS telemetry loop (Demo Mode)
  useEffect(() => {
    if (!APP_CONFIG.isDemoMode) return;

    const intervalMs = Math.max(2000, settings.gpsIntervalSeconds * 1000);
    const timer = setInterval(() => {
      const now = Date.now();
      setLocations((prev) => {
        const next: Record<string, LiveLocation> = { ...prev };
        const newHistoryEntries: LocationHistoryEntry[] = [];

        buses.forEach((bus) => {
          if (!bus.active) return;
          const route = routes.find((r) => r.routeId === bus.routeId);
          if (!route || route.polyline.length < 2) return;

          const tracker = progressRef.current[bus.busId] || {
            index: 0,
            direction: 1 as const,
          };

          let nextIdx = tracker.index + tracker.direction;
          let nextDir = tracker.direction;
          if (nextIdx >= route.polyline.length) {
            nextIdx = route.polyline.length - 2;
            nextDir = -1;
          } else if (nextIdx < 0) {
            nextIdx = 1;
            nextDir = 1;
          }
          progressRef.current[bus.busId] = {
            index: nextIdx,
            direction: nextDir,
          };

          const [lat, lng] = route.polyline[nextIdx];
          // Add slight realistic GPS jitter (~10-20m)
          const jitterLat = lat + (Math.random() - 0.5) * 0.0002;
          const jitterLng = lng + (Math.random() - 0.5) * 0.0002;
          const baseSpeed = bus.isDelayed ? 9 : 28 + Math.floor(Math.random() * 14);

          const updatedLoc: LiveLocation = {
            busId: bus.busId,
            latitude: Number(jitterLat.toFixed(6)),
            longitude: Number(jitterLng.toFixed(6)),
            speed: baseSpeed,
            heading: nextDir === 1 ? 140 : 320,
            routeId: bus.routeId,
            timestamp: now,
          };
          next[bus.busId] = updatedLoc;

          newHistoryEntries.push({
            ...updatedLoc,
            historyId: `${bus.busId}-${now}`,
          });
        });

        if (newHistoryEntries.length > 0) {
          setHistory((h) => [...newHistoryEntries, ...h].slice(0, 100));
        }

        return next;
      });
      setLastTick(now);
    }, intervalMs);

    return () => clearInterval(timer);
  }, [buses, routes, settings.gpsIntervalSeconds]);

  const enrichedBuses = useMemo<EnrichedBus[]>(() => {
    return buses.map((bus) => {
      const location: LiveLocation = locations[bus.busId] || {
        busId: bus.busId,
        latitude: APP_CONFIG.mapDefaultCenter[0],
        longitude: APP_CONFIG.mapDefaultCenter[1],
        speed: 0,
        routeId: bus.routeId,
        timestamp: 0,
      };
      const route = routes.find((r) => r.routeId === bus.routeId);
      const status = deriveBusStatus(
        location.timestamp,
        location.speed,
        bus.isDelayed,
        lastTick
      );

      let nextStop: Stop | undefined;
      let etaMinutes: number | undefined;

      if (route && route.stopIds.length > 0) {
        const routeStops = route.stopIds
          .map((id) => stops.find((s) => s.stopId === id))
          .filter((s): s is Stop => Boolean(s));

        if (routeStops.length > 0) {
          let closest = routeStops[0];
          let minDist = Infinity;
          for (const st of routeStops) {
            const d = calculateDistanceKm(
              location.latitude,
              location.longitude,
              st.latitude,
              st.longitude
            );
            if (d < minDist) {
              minDist = d;
              closest = st;
            }
          }
          nextStop = closest;
          etaMinutes =
            status === "offline"
              ? undefined
              : estimateConventionalEtaMinutes(minDist, location.speed);
        }
      }

      return {
        ...bus,
        location,
        status,
        route,
        nextStop,
        etaMinutes,
      };
    });
  }, [buses, locations, routes, stops, lastTick]);

  const toggleFavorite = useCallback((busId: string) => {
    setFavoriteBusIds((prev) => {
      const next = prev.includes(busId)
        ? prev.filter((id) => id !== busId)
        : [...prev, busId];
      try {
        localStorage.setItem("smartbus_favorites", JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const addBus = useCallback((bus: Omit<Bus, "busId">) => {
    const busId = `BUS${String(Date.now()).slice(-4)}`;
    setBuses((prev) => [{ ...bus, busId }, ...prev]);
    setLocations((prev) => ({
      ...prev,
      [busId]: {
        busId,
        latitude: APP_CONFIG.mapDefaultCenter[0],
        longitude: APP_CONFIG.mapDefaultCenter[1],
        speed: bus.active ? 26 : 0,
        routeId: bus.routeId,
        timestamp: bus.active ? Date.now() : 0,
      },
    }));
  }, []);

  const updateBus = useCallback((bus: Bus) => {
    setBuses((prev) => prev.map((b) => (b.busId === bus.busId ? bus : b)));
  }, []);

  const deleteBus = useCallback((busId: string) => {
    setBuses((prev) => prev.filter((b) => b.busId !== busId));
  }, []);

  const addRoute = useCallback((route: Omit<BusRoute, "routeId">) => {
    const routeId = `R${String(Date.now()).slice(-4)}`;
    setRoutes((prev) => [{ ...route, routeId }, ...prev]);
  }, []);

  const updateRoute = useCallback((route: BusRoute) => {
    setRoutes((prev) =>
      prev.map((r) => (r.routeId === route.routeId ? route : r))
    );
  }, []);

  const deleteRoute = useCallback((routeId: string) => {
    setRoutes((prev) => prev.filter((r) => r.routeId !== routeId));
  }, []);

  const addStop = useCallback((stop: Omit<Stop, "stopId">) => {
    const stopId = `STOP${String(Date.now()).slice(-4)}`;
    setStops((prev) => [{ ...stop, stopId }, ...prev]);
  }, []);

  const updateStop = useCallback((stop: Stop) => {
    setStops((prev) =>
      prev.map((s) => (s.stopId === stop.stopId ? stop : s))
    );
  }, []);

  const deleteStop = useCallback((stopId: string) => {
    setStops((prev) => prev.filter((s) => s.stopId !== stopId));
  }, []);

  const addDevice = useCallback(
    (
      device: Omit<
        GPSDevice,
        "deviceId" | "lastHeartbeat" | "signalStrength" | "batteryLevel"
      >
    ) => {
      const deviceId = `DEV${String(Date.now()).slice(-4)}`;
      setDevices((prev) => [
        {
          ...device,
          deviceId,
          signalStrength: device.status === "connected" ? 90 : 0,
          batteryLevel: 95,
          lastHeartbeat: Date.now(),
        },
        ...prev,
      ]);
    },
    []
  );

  const updateDevice = useCallback((device: GPSDevice) => {
    setDevices((prev) =>
      prev.map((d) => (d.deviceId === device.deviceId ? device : d))
    );
  }, []);

  const deleteDevice = useCallback((deviceId: string) => {
    setDevices((prev) => prev.filter((d) => d.deviceId !== deviceId));
  }, []);

  const updateSettings = useCallback((next: SystemSettings) => {
    setSettings(next);
  }, []);

  const resolveAlert = useCallback((alertId: string) => {
    setAlerts((prev) =>
      prev.map((a) => (a.alertId === alertId ? { ...a, resolved: true } : a))
    );
  }, []);

  return (
    <FleetContext.Provider
      value={{
        buses,
        enrichedBuses,
        routes,
        stops,
        devices,
        locations,
        history,
        notifications,
        alerts,
        users,
        settings,
        favoriteBusIds,
        toggleFavorite,
        markAllNotificationsRead,
        addBus,
        updateBus,
        deleteBus,
        addRoute,
        updateRoute,
        deleteRoute,
        addStop,
        updateStop,
        deleteStop,
        addDevice,
        updateDevice,
        deleteDevice,
        updateSettings,
        resolveAlert,
      }}
    >
      {children}
    </FleetContext.Provider>
  );
}

export function useFleet() {
  const ctx = useContext(FleetContext);
  if (!ctx) throw new Error("useFleet must be used within FleetProvider");
  return ctx;
}
