"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";
import type { BusRoute, EnrichedBus, Stop } from "@/types";

const BusMapClient = dynamic(() => import("./bus-map-client"), {
  ssr: false,
  loading: () => <Skeleton className="h-[440px] w-full rounded-[12px]" />,
});

export interface LiveBusMapProps {
  buses: EnrichedBus[];
  routes: BusRoute[];
  stops: Stop[];
  selectedBusId?: string | null;
  selectedRouteId?: string | null;
  onSelectBus?: (busId: string) => void;
  heightClassName?: string;
}

export function LiveBusMap(props: LiveBusMapProps) {
  return <BusMapClient {...props} />;
}
