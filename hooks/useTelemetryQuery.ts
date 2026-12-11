'use client';

import { useQuery } from '@tanstack/react-query';

export interface TelemetryReading {
  ph: number | null;
  tds: number | null;
  suhu_air: number | null;
  temperature?: number | null;
  level_air: number | null;
  water_level?: number | null;
  humidity?: number | null;
  pump_status: string | null;
  yolo_status?: string | null;
  yolo_confidence?: number | null;
  timestamp?: string;
  node_id?: string;
}

export interface TelemetryHistoryPoint {
  time: string;
  timestamp?: string;
  tds: number | null;
  ph: number | null;
  suhu: number | null;
  suhu_air?: number | null;
  level_air?: number | null;
}

/**
 * Centralized telemetry query hook using TanStack Query.
 * Shares telemetry state across all pages (Dashboard, Monitoring, IoT)
 * eliminating duplicate polling intervals and providing instant 0ms cached page transitions.
 */
export function useTelemetryQuery(system: 'DFT' | 'VERTICAL' = 'DFT') {
  return useQuery<TelemetryReading | null>({
    queryKey: ['telemetry', system],
    queryFn: async () => {
      const res = await fetch(`/api/telemetry/latest?system=${system}`, { cache: 'no-store' });
      if (!res.ok) {
        throw new Error(`Gagal mengambil data telemetri: ${res.status}`);
      }
      const data = await res.json();
      if (data && (data.ph !== null || data.tds !== null || data.suhu_air !== null)) {
        return data;
      }
      return null;
    },
    refetchInterval: 3000,
    staleTime: 2500,
    retry: 1,
  });
}

/**
 * Centralized history query hook for charts and analytics.
 */
export function useTelemetryHistoryQuery(system: 'DFT' | 'VERTICAL' = 'DFT', hours: number = 24) {
  return useQuery<TelemetryHistoryPoint[]>({
    queryKey: ['telemetry-history', system, hours],
    queryFn: async () => {
      const res = await fetch(`/api/telemetry/history?system=${system}&hours=${hours}`, { cache: 'no-store' });
      if (!res.ok) {
        return [];
      }
      const data = await res.json();
      if (Array.isArray(data)) {
        return data.map((d: any, i: number) => {
          const rawTemp = d.suhu_air ?? d.suhu_ruangan ?? d.suhu_lingkungan ?? d.temperature;
          const rawWater = d.level_air ?? d.water_level;
          return {
            time: d.time || (d.timestamp ? d.timestamp.split(' ')[1]?.slice(0, 5) : `${i}`),
            timestamp: d.timestamp || d.time || '',
            tds: typeof d.tds === 'number' ? Math.round(d.tds) : null,
            ph: typeof d.ph === 'number' ? Number(d.ph.toFixed(2)) : null,
            suhu: typeof rawTemp === 'number' ? Number(rawTemp.toFixed(1)) : null,
            level_air: typeof rawWater === 'number' ? Math.round(rawWater) : null,
          };
        });
      }
      return [];
    },
    refetchInterval: 10000,
    staleTime: 8000,
    retry: 1,
  });
}
