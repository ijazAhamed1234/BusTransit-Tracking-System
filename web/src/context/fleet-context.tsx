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
import { onAuthStateChanged } from "firebase/auth";
import { onValue, ref, remove, set, update } from "firebase/database";
import { APP_CONFIG } from "@/lib/constants";
import {
  getFirebaseClientAuth,
  getFirebaseClientDatabase,
  isFirebaseClientConfigured,
} from "@/lib/firebase/client";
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
  firebaseError: string | null;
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
  addDevice: (
    device: Omit<
      GPSDevice,
      "deviceId" | "lastHeartbeat" | "signalStrength" | "batteryLevel"
    >
  ) => void;
  updateDevice: (device: GPSDevice) => void;
  deleteDevice: (deviceId: string) => void;
  updateSettings: (next: SystemSettings) => void;
  resolveAlert: (alertId: string) => void;
}

const FleetContext = createContext<FleetContextValue | null>(null);

function recordMapToArray<T>(val: Record<string, T> | null | undefined): T[] {
  if (!val || typeof val !== "object") return [];
  return Object.values(val);
}

export function FleetProvider({ children }: { children: React.ReactNode }) {
  const isDemo = APP_CONFIG.isDemoMode;
  const useSimTracking = isDemo || APP_CONFIG.enableSimulatedTracking;

  const [buses, setBuses] = useState<Bus[]>(() =>
    useSimTracking ? MOCK_BUSES : []
  );
  const [routes, setRoutes] = useState<BusRoute[]>(() =>
    useSimTracking ? MOCK_ROUTES : []
  );
  const [stops, setStops] = useState<Stop[]>(() =>
    useSimTracking ? MOCK_STOPS : []
  );
  const [devices, setDevices] = useState<GPSDevice[]>(() =>
    useSimTracking ? MOCK_DEVICES : []
  );
  const [locations, setLocations] = useState<Record<string, LiveLocation>>(() =>
    useSimTracking ? MOCK_INITIAL_LOCATIONS : {}
  );
  const [history, setHistory] = useState<LocationHistoryEntry[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>(() =>
    isDemo ? MOCK_NOTIFICATIONS : []
  );
  const [alerts, setAlerts] = useState<SystemAlert[]>(() =>
    useSimTracking ? MOCK_ALERTS : []
  );
  const [users, setUsers] = useState<UserProfile[]>(() =>
    isDemo ? MOCK_USERS : []
  );
  const [settings, setSettings] = useState<SystemSettings>(MOCK_SETTINGS);
  const [favoriteBusIds, setFavoriteBusIds] = useState<string[]>(() =>
    isDemo ? ["BUS001"] : []
  );
  const [firebaseUid, setFirebaseUid] = useState<string | null>(null);
  const [firebaseError, setFirebaseError] = useState<string | null>(null);
  const [lastTick, setLastTick] = useState<number>(() => Date.now());

  const progressRef = useRef<Record<string, { index: number; direction: 1 | -1 }>>({
    BUS001: { index: 1, direction: 1 },
    BUS002: { index: 2, direction: 1 },
    BUS003: { index: 1, direction: 1 },
    BUS004: { index: 2, direction: 1 },
  });

  // Load persisted demo favorites on client
  useEffect(() => {
    if (!isDemo) return;
    queueMicrotask(() => {
      try {
        const saved = localStorage.getItem("bustransit_favorites");
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) setFavoriteBusIds(parsed);
        }
      } catch {
        // Ignore storage errors
      }
    });
  }, [isDemo]);

  // Firebase Realtime Database listeners when Firebase mode is enabled
  useEffect(() => {
    if (isDemo || !isFirebaseClientConfigured()) return;

    const db = getFirebaseClientDatabase();
    const auth = getFirebaseClientAuth();
    if (!db || !auth) return;

    const unsubscribers: Array<() => void> = [];
    let userUnsubs: Array<() => void> = [];

    const handleDbError = (err: Error) => {
      setFirebaseError(err.message);
    };

    unsubscribers.push(
      onValue(
        ref(db, "routes"),
        (snap) => {
          const list = recordMapToArray<BusRoute>(snap.val());
          if (list.length > 0 || !useSimTracking) setRoutes(list);
        },
        handleDbError
      ),
      onValue(
        ref(db, "stops"),
        (snap) => {
          const list = recordMapToArray<Stop>(snap.val());
          if (list.length > 0 || !useSimTracking) setStops(list);
        },
        handleDbError
      )
    );

    const unsubAuth = onAuthStateChanged(auth, async (user) => {
      userUnsubs.forEach((u) => u());
      userUnsubs = [];

      if (!user) {
        setFirebaseUid(null);
        return;
      }

      setFirebaseUid(user.uid);
      const tokenResult = await user.getIdTokenResult();
      const isAdmin = tokenResult.claims.admin === true;

      userUnsubs.push(
        onValue(
          ref(db, "buses"),
          (snap) => {
            const list = recordMapToArray<Bus>(snap.val());
            if (list.length > 0 || !useSimTracking) setBuses(list);
          },
          handleDbError
        ),
        onValue(
          ref(db, "live_locations"),
          (snap) => {
            const val = snap.val();
            if (val || !useSimTracking) setLocations(val || {});
          },
          handleDbError
        ),
        onValue(
          ref(db, "settings"),
          (snap) => {
            if (snap.exists()) setSettings(snap.val());
          },
          handleDbError
        ),
        onValue(
          ref(db, `favorites/${user.uid}`),
          (snap) => {
            const val = snap.val() as Record<string, boolean> | null;
            setFavoriteBusIds(val ? Object.keys(val).filter((k) => val[k]) : []);
          },
          handleDbError
        ),
        onValue(
          ref(db, `notifications/${user.uid}`),
          (snap) => setNotifications(recordMapToArray<AppNotification>(snap.val())),
          handleDbError
        )
      );

      if (isAdmin) {
        userUnsubs.push(
          onValue(
            ref(db, "devices"),
            (snap) => setDevices(recordMapToArray<GPSDevice>(snap.val())),
            handleDbError
          ),
          onValue(
            ref(db, "alerts"),
            (snap) => setAlerts(recordMapToArray<SystemAlert>(snap.val())),
            handleDbError
          ),
          onValue(
            ref(db, "users"),
            (snap) => setUsers(recordMapToArray<UserProfile>(snap.val())),
            handleDbError
          ),
          onValue(
            ref(db, "location_history"),
            (snap) => {
              const all = snap.val() as Record<
                string,
                Record<string, LiveLocation>
              > | null;
              if (!all) {
                setHistory([]);
                return;
              }
              const flat: LocationHistoryEntry[] = [];
              for (const [busId, entries] of Object.entries(all)) {
                for (const [historyId, entry] of Object.entries(entries || {})) {
                  flat.push({ ...entry, busId, historyId });
                }
              }
              flat.sort((a, b) => b.timestamp - a.timestamp);
              setHistory(flat.slice(0, 100));
            },
            handleDbError
          )
        );
      }
    });

    return () => {
      unsubAuth();
      userUnsubs.forEach((u) => u());
      unsubscribers.forEach((u) => u());
    };
  }, [isDemo, useSimTracking]);

  // Simulated 5-second GPS telemetry loop (runs when simulated tracking is enabled and no live RTDB telemetry overrides it)
  useEffect(() => {
    if (!useSimTracking) return;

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
          const jitterLat = lat + (Math.random() - 0.5) * 0.0002;
          const jitterLng = lng + (Math.random() - 0.5) * 0.0002;
          const baseSpeed = bus.isDelayed
            ? 9
            : 28 + Math.floor(Math.random() * 14);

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
  }, [useSimTracking, buses, routes, settings.gpsIntervalSeconds]);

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

  const toggleFavorite = useCallback(
    (busId: string) => {
      if (!isDemo && firebaseUid) {
        const db = getFirebaseClientDatabase();
        if (db) {
          const isFav = favoriteBusIds.includes(busId);
          set(ref(db, `favorites/${firebaseUid}/${busId}`), isFav ? null : true);
          return;
        }
      }
      setFavoriteBusIds((prev) => {
        const next = prev.includes(busId)
          ? prev.filter((id) => id !== busId)
          : [...prev, busId];
        try {
          localStorage.setItem("bustransit_favorites", JSON.stringify(next));
        } catch {
          // Ignore storage errors
        }
        return next;
      });
    },
    [isDemo, firebaseUid, favoriteBusIds]
  );

  const markAllNotificationsRead = useCallback(() => {
    if (!isDemo && firebaseUid) {
      const db = getFirebaseClientDatabase();
      if (db) {
        const updates: Record<string, boolean> = {};
        notifications.forEach((n) => {
          updates[`notifications/${firebaseUid}/${n.notificationId}/read`] = true;
        });
        if (Object.keys(updates).length > 0) update(ref(db), updates);
        return;
      }
    }
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, [isDemo, firebaseUid, notifications]);

  const addBus = useCallback(
    (bus: Omit<Bus, "busId">) => {
      const busId = `BUS${String(Date.now()).slice(-4)}`;
      const fullBus: Bus = { ...bus, busId };
      if (!isDemo) {
        const db = getFirebaseClientDatabase();
        if (db) {
          set(ref(db, `buses/${busId}`), fullBus);
          return;
        }
      }
      setBuses((prev) => [fullBus, ...prev]);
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
    },
    [isDemo]
  );

  const updateBus = useCallback(
    (bus: Bus) => {
      if (!isDemo) {
        const db = getFirebaseClientDatabase();
        if (db) {
          set(ref(db, `buses/${bus.busId}`), bus);
          return;
        }
      }
      setBuses((prev) => prev.map((b) => (b.busId === bus.busId ? bus : b)));
    },
    [isDemo]
  );

  const deleteBus = useCallback(
    (busId: string) => {
      if (!isDemo) {
        const db = getFirebaseClientDatabase();
        if (db) {
          remove(ref(db, `buses/${busId}`));
          return;
        }
      }
      setBuses((prev) => prev.filter((b) => b.busId !== busId));
    },
    [isDemo]
  );

  const addRoute = useCallback(
    (route: Omit<BusRoute, "routeId">) => {
      const routeId = `R${String(Date.now()).slice(-4)}`;
      const fullRoute: BusRoute = { ...route, routeId };
      if (!isDemo) {
        const db = getFirebaseClientDatabase();
        if (db) {
          set(ref(db, `routes/${routeId}`), fullRoute);
          return;
        }
      }
      setRoutes((prev) => [fullRoute, ...prev]);
    },
    [isDemo]
  );

  const updateRoute = useCallback(
    (route: BusRoute) => {
      if (!isDemo) {
        const db = getFirebaseClientDatabase();
        if (db) {
          set(ref(db, `routes/${route.routeId}`), route);
          return;
        }
      }
      setRoutes((prev) =>
        prev.map((r) => (r.routeId === route.routeId ? route : r))
      );
    },
    [isDemo]
  );

  const deleteRoute = useCallback(
    (routeId: string) => {
      if (!isDemo) {
        const db = getFirebaseClientDatabase();
        if (db) {
          remove(ref(db, `routes/${routeId}`));
          return;
        }
      }
      setRoutes((prev) => prev.filter((r) => r.routeId !== routeId));
    },
    [isDemo]
  );

  const addStop = useCallback(
    (stop: Omit<Stop, "stopId">) => {
      const stopId = `STOP${String(Date.now()).slice(-4)}`;
      const fullStop: Stop = { ...stop, stopId };
      if (!isDemo) {
        const db = getFirebaseClientDatabase();
        if (db) {
          set(ref(db, `stops/${stopId}`), fullStop);
          return;
        }
      }
      setStops((prev) => [fullStop, ...prev]);
    },
    [isDemo]
  );

  const updateStop = useCallback(
    (stop: Stop) => {
      if (!isDemo) {
        const db = getFirebaseClientDatabase();
        if (db) {
          set(ref(db, `stops/${stop.stopId}`), stop);
          return;
        }
      }
      setStops((prev) =>
        prev.map((s) => (s.stopId === stop.stopId ? stop : s))
      );
    },
    [isDemo]
  );

  const deleteStop = useCallback(
    (stopId: string) => {
      if (!isDemo) {
        const db = getFirebaseClientDatabase();
        if (db) {
          remove(ref(db, `stops/${stopId}`));
          return;
        }
      }
      setStops((prev) => prev.filter((s) => s.stopId !== stopId));
    },
    [isDemo]
  );

  const addDevice = useCallback(
    (
      device: Omit<
        GPSDevice,
        "deviceId" | "lastHeartbeat" | "signalStrength" | "batteryLevel"
      >
    ) => {
      const deviceId = `DEV${String(Date.now()).slice(-4)}`;
      const fullDevice: GPSDevice = {
        ...device,
        deviceId,
        signalStrength: device.status === "connected" ? 90 : 0,
        batteryLevel: 95,
        lastHeartbeat: Date.now(),
      };
      if (!isDemo) {
        const db = getFirebaseClientDatabase();
        if (db) {
          set(ref(db, `devices/${deviceId}`), fullDevice);
          return;
        }
      }
      setDevices((prev) => [fullDevice, ...prev]);
    },
    [isDemo]
  );

  const updateDevice = useCallback(
    (device: GPSDevice) => {
      if (!isDemo) {
        const db = getFirebaseClientDatabase();
        if (db) {
          set(ref(db, `devices/${device.deviceId}`), device);
          return;
        }
      }
      setDevices((prev) =>
        prev.map((d) => (d.deviceId === device.deviceId ? device : d))
      );
    },
    [isDemo]
  );

  const deleteDevice = useCallback(
    (deviceId: string) => {
      if (!isDemo) {
        const db = getFirebaseClientDatabase();
        if (db) {
          remove(ref(db, `devices/${deviceId}`));
          return;
        }
      }
      setDevices((prev) => prev.filter((d) => d.deviceId !== deviceId));
    },
    [isDemo]
  );

  const updateSettings = useCallback(
    (next: SystemSettings) => {
      if (!isDemo) {
        const db = getFirebaseClientDatabase();
        if (db) {
          set(ref(db, "settings"), next);
          return;
        }
      }
      setSettings(next);
    },
    [isDemo]
  );

  const resolveAlert = useCallback(
    (alertId: string) => {
      if (!isDemo) {
        const db = getFirebaseClientDatabase();
        if (db) {
          update(ref(db, `alerts/${alertId}`), { resolved: true });
          return;
        }
      }
      setAlerts((prev) =>
        prev.map((a) => (a.alertId === alertId ? { ...a, resolved: true } : a))
      );
    },
    [isDemo]
  );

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
        firebaseError,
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
