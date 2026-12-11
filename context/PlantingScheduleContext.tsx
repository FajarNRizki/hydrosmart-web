"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from "react";
import type { HydroSystemApiKey } from "@/lib/hydro-system";
import {
  CropType,
  CROP_PRESETS,
  CropScheduleItem,
  DEFAULT_CROP_SCHEDULES,
  DEFAULT_SELECTED_CROP_BY_SYSTEM,
  PlantingMetrics,
  calculatePlantingMetrics,
} from "@/lib/planting-schedule";
import { useHydroSystem } from "./HydroSystemContext";

const STORAGE_KEY = "hydrosmart_crop_schedules_v2";

interface StoredPlantingState {
  cropSchedules: Record<CropType, CropScheduleItem>;
  selectedCropBySystem: Record<HydroSystemApiKey, CropType>;
  updatedAt?: string;
}

const DEFAULT_STATE: StoredPlantingState = {
  cropSchedules: DEFAULT_CROP_SCHEDULES,
  selectedCropBySystem: DEFAULT_SELECTED_CROP_BY_SYSTEM,
};

export type ScheduleSyncStatus = "synced" | "syncing" | "local";

interface PlantingScheduleContextType {
  cropSchedules: Record<CropType, CropScheduleItem>;
  cropMetrics: Record<CropType, PlantingMetrics>;
  selectedCropBySystem: Record<HydroSystemApiKey, CropType>;
  activeCrop: CropType;
  activeSchedule: CropScheduleItem;
  activeMetrics: PlantingMetrics;
  syncStatus: ScheduleSyncStatus;
  setActiveCrop: (cropType: CropType) => void;
  setActiveSowDate: (sowDate: string) => void;
  updateCropSchedule: (cropType: CropType, patch: Partial<Omit<CropScheduleItem, "cropType">>) => void;
  updateSchedule: (
    system: HydroSystemApiKey,
    patch: Partial<{ cropType: CropType; sowDate: string; customTotalHss: number }>
  ) => void;
  resetCropToDefault: (cropType: CropType) => void;
  resetScheduleToDefault: (system: HydroSystemApiKey) => void;
}

const PlantingScheduleContext = createContext<PlantingScheduleContextType | undefined>(undefined);

function isValidSchedulePayload(parsed: any): parsed is StoredPlantingState {
  return Boolean(
    parsed?.cropSchedules?.pakcoy?.sowDate &&
      parsed?.cropSchedules?.caisim?.sowDate &&
      parsed?.cropSchedules?.selada?.sowDate
  );
}

function normalizeState(parsed: StoredPlantingState): StoredPlantingState {
  return {
    cropSchedules: {
      pakcoy: { ...DEFAULT_CROP_SCHEDULES.pakcoy, ...parsed.cropSchedules.pakcoy },
      caisim: { ...DEFAULT_CROP_SCHEDULES.caisim, ...parsed.cropSchedules.caisim },
      selada: { ...DEFAULT_CROP_SCHEDULES.selada, ...parsed.cropSchedules.selada },
    },
    selectedCropBySystem: {
      ...DEFAULT_SELECTED_CROP_BY_SYSTEM,
      ...(parsed.selectedCropBySystem || {}),
    },
    updatedAt: parsed.updatedAt,
  };
}

function persistLocal(state: StoredPlantingState) {
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota / private mode errors
    }
  }
}

export function PlantingScheduleProvider({ children }: { children: React.ReactNode }) {
  const { activeSystem } = useHydroSystem();
  const [state, setState] = useState<StoredPlantingState>(DEFAULT_STATE);
  const [syncStatus, setSyncStatus] = useState<ScheduleSyncStatus>("local");

  const pushToServer = useCallback(async (nextState: StoredPlantingState) => {
    setSyncStatus("syncing");
    try {
      const res = await fetch("/api/planting-schedule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nextState),
      });
      setSyncStatus(res.ok ? "synced" : "local");
    } catch {
      setSyncStatus("local");
    }
  }, []);

  useEffect(() => {
    let localState: StoredPlantingState | null = null;
    if (typeof window !== "undefined") {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (isValidSchedulePayload(parsed)) {
            localState = normalizeState(parsed);
            setState(localState);
          }
        }
      } catch {
        // Keep defaults on parse error
      }
    }

    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/planting-schedule", { cache: "no-store" });
        if (!res.ok) {
          if (!cancelled) setSyncStatus("local");
          return;
        }
        const serverData = await res.json().catch(() => null);
        if (cancelled) return;

        if (isValidSchedulePayload(serverData)) {
          const normalizedServer = normalizeState(serverData);
          const localTime = localState?.updatedAt ? Date.parse(localState.updatedAt) : 0;
          const serverTime = normalizedServer.updatedAt ? Date.parse(normalizedServer.updatedAt) : 0;

          if (localState && localTime > serverTime) {
            await pushToServer(localState);
          } else {
            setState(normalizedServer);
            persistLocal(normalizedServer);
            setSyncStatus("synced");
          }
        } else if (localState) {
          await pushToServer(localState);
        } else {
          setSyncStatus("synced");
        }
      } catch {
        if (!cancelled) setSyncStatus("local");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [pushToServer]);

  const commitState = useCallback(
    (updater: (prev: StoredPlantingState) => StoredPlantingState) => {
      setState((prev) => {
        const next = {
          ...updater(prev),
          updatedAt: new Date().toISOString(),
        };
        persistLocal(next);
        void pushToServer(next);
        return next;
      });
    },
    [pushToServer]
  );

  const updateCropSchedule = useCallback(
    (cropType: CropType, patch: Partial<Omit<CropScheduleItem, "cropType">>) => {
      commitState((prev) => ({
        ...prev,
        cropSchedules: {
          ...prev.cropSchedules,
          [cropType]: {
            ...prev.cropSchedules[cropType],
            ...patch,
            cropType,
          },
        },
      }));
    },
    [commitState]
  );

  const setActiveCrop = useCallback(
    (cropType: CropType) => {
      commitState((prev) => ({
        ...prev,
        selectedCropBySystem: {
          ...prev.selectedCropBySystem,
          [activeSystem]: cropType,
        },
      }));
    },
    [activeSystem, commitState]
  );

  const setActiveSowDate = useCallback(
    (sowDate: string) => {
      commitState((prev) => {
        const targetCrop = prev.selectedCropBySystem[activeSystem] || DEFAULT_SELECTED_CROP_BY_SYSTEM[activeSystem];
        return {
          ...prev,
          cropSchedules: {
            ...prev.cropSchedules,
            [targetCrop]: {
              ...prev.cropSchedules[targetCrop],
              sowDate,
            },
          },
        };
      });
    },
    [activeSystem, commitState]
  );

  const updateSchedule = useCallback(
    (
      system: HydroSystemApiKey,
      patch: Partial<{ cropType: CropType; sowDate: string; customTotalHss: number }>
    ) => {
      commitState((prev) => {
        const currentCrop = prev.selectedCropBySystem[system] || DEFAULT_SELECTED_CROP_BY_SYSTEM[system];
        const targetCrop = patch.cropType ?? currentCrop;
        const currentCropItem = prev.cropSchedules[targetCrop] || DEFAULT_CROP_SCHEDULES[targetCrop];

        return {
          selectedCropBySystem: {
            ...prev.selectedCropBySystem,
            [system]: targetCrop,
          },
          cropSchedules: {
            ...prev.cropSchedules,
            [targetCrop]: {
              ...currentCropItem,
              sowDate: patch.sowDate ?? currentCropItem.sowDate,
              customTotalHss: patch.customTotalHss ?? currentCropItem.customTotalHss,
              cropType: targetCrop,
            },
          },
        };
      });
    },
    [commitState]
  );

  const resetCropToDefault = useCallback(
    (cropType: CropType) => {
      commitState((prev) => ({
        ...prev,
        cropSchedules: {
          ...prev.cropSchedules,
          [cropType]: {
            ...DEFAULT_CROP_SCHEDULES[cropType],
            customTotalHss: CROP_PRESETS[cropType].targetTotalHss,
          },
        },
      }));
    },
    [commitState]
  );

  const resetScheduleToDefault = useCallback(
    (system: HydroSystemApiKey) => {
      commitState((prev) => {
        const defaultCrop = DEFAULT_SELECTED_CROP_BY_SYSTEM[system];
        return {
          selectedCropBySystem: {
            ...prev.selectedCropBySystem,
            [system]: defaultCrop,
          },
          cropSchedules: {
            ...prev.cropSchedules,
            [defaultCrop]: DEFAULT_CROP_SCHEDULES[defaultCrop],
          },
        };
      });
    },
    [commitState]
  );

  const cropMetrics = useMemo<Record<CropType, PlantingMetrics>>(
    () => ({
      pakcoy: calculatePlantingMetrics(state.cropSchedules.pakcoy),
      caisim: calculatePlantingMetrics(state.cropSchedules.caisim),
      selada: calculatePlantingMetrics(state.cropSchedules.selada),
    }),
    [state.cropSchedules]
  );

  const activeCrop = state.selectedCropBySystem[activeSystem] || DEFAULT_SELECTED_CROP_BY_SYSTEM[activeSystem];
  const activeSchedule = state.cropSchedules[activeCrop];
  const activeMetrics = cropMetrics[activeCrop];

  const value = useMemo(
    () => ({
      cropSchedules: state.cropSchedules,
      cropMetrics,
      selectedCropBySystem: state.selectedCropBySystem,
      activeCrop,
      activeSchedule,
      activeMetrics,
      syncStatus,
      setActiveCrop,
      setActiveSowDate,
      updateCropSchedule,
      updateSchedule,
      resetCropToDefault,
      resetScheduleToDefault,
    }),
    [
      state,
      cropMetrics,
      activeCrop,
      activeSchedule,
      activeMetrics,
      syncStatus,
      setActiveCrop,
      setActiveSowDate,
      updateCropSchedule,
      updateSchedule,
      resetCropToDefault,
      resetScheduleToDefault,
    ]
  );

  return (
    <PlantingScheduleContext.Provider value={value}>
      {children}
    </PlantingScheduleContext.Provider>
  );
}

export function usePlantingSchedule() {
  const ctx = useContext(PlantingScheduleContext);
  if (!ctx) {
    throw new Error("usePlantingSchedule must be used within a PlantingScheduleProvider");
  }
  return ctx;
}
