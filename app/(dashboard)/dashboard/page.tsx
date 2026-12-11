"use client";

import { useState, useEffect } from "react";
import {
  Video,
  Power,
  CheckCircle2,
  Lock,
  Clock,
  TrendingUp,
  RefreshCw,
  EyeOff,
  Eye,
  Sparkles,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { useHydroSystem } from "@/context/HydroSystemContext";
import { useAuthRole } from "@/context/AuthRoleContext";
import { useTelemetryQuery, useTelemetryHistoryQuery } from "@/hooks/useTelemetryQuery";
import { useGatewayConfig } from "@/context/GatewayConfigContext";
import { HYDRO_SYSTEMS } from "@/lib/hydro-system";
import PlantingStatusBanner from "@/components/calendar/PlantingStatusBanner";

/* ─── Types ──────────────────────────────────────────────── */

interface Telemetry {
  ph: number | null;
  tds: number | null;
  suhu_air: number | null;
  level_air: number | null;
  pump_status: string | null;
  yolo_status?: string | null;
  yolo_confidence?: number | null;
}

/* ─── Status Helper ──────────────────────────────────────── */

function getStatus(val: number | null | undefined, min: number, max: number, type: "ph" | "tds" | "temp" | "water") {
  if (val === null || val === undefined) {
    return { label: "OFFLINE", severity: "offline" as const, color: "zinc" };
  }
  if (val >= min && val <= max) {
    const normalLabel = type === "ph" ? "OPTIMAL" : type === "tds" ? "NORMAL" : type === "temp" ? "STABIL" : "AMAN";
    return { label: normalLabel, severity: "normal" as const, color: "green" };
  }
  const diff = val < min ? min - val : val - max;
  if (diff <= (max - min) * 0.3) {
    return { label: "PERHATIAN", severity: "warning" as const, color: "amber" };
  }
  return { label: "BAHAYA", severity: "danger" as const, color: "red" };
}

const STATUS_CAPSULES: Record<string, string> = {
  green: "bg-[#e8f5e9] dark:bg-[#1b2b1a] text-[#2e7d32] dark:text-[#4ade80] border-[#c8e6c9] dark:border-[#2d472c]",
  amber: "bg-[#fff8e1] dark:bg-[#2d2412] text-[#b45309] dark:text-[#fbbf24] border-[#fde68a] dark:border-[#4d3a14]",
  red: "bg-[#fee2e2] dark:bg-[#2d1414] text-[#b91c1c] dark:text-[#f87171] border-[#fca5a5] dark:border-[#4d1f1f]",
  zinc: "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-700",
};

/* ─── Main Dashboard Page ────────────────────────────────── */

export default function DashboardPage() {
  const { activeSystem } = useHydroSystem();
  const { isAdmin } = useAuthRole();
  const { cameraUrl } = useGatewayConfig();
  const system = activeSystem || "DFT";
  const [historyHours, setHistoryHours] = useState(24);
  const [isPumpOn, setIsPumpOn] = useState(false);
  const [isPumpLoading, setIsPumpLoading] = useState(false);
  const [isStreamOn, setIsStreamOn] = useState(true);

  // Centralized TanStack Query cache — shares state with MonitoringPage (0ms transition)
  const { data: rawTelemetry, isLoading: isTelemetryLoading, refetch: refetchTelemetry } = useTelemetryQuery(system);
  const { data: history = [], refetch: refetchHistory } = useTelemetryHistoryQuery(system, historyHours);

  const isDft = system === "DFT";
  const systemConfig = isDft ? HYDRO_SYSTEMS.dft : HYDRO_SYSTEMS.vertikal;
  const plant = systemConfig.crop;

  const telemetry: Telemetry | null = rawTelemetry ? {
    ph: rawTelemetry.ph,
    tds: rawTelemetry.tds,
    suhu_air: rawTelemetry.suhu_air ?? rawTelemetry.temperature ?? null,
    level_air: rawTelemetry.level_air ?? rawTelemetry.water_level ?? null,
    pump_status: rawTelemetry.pump_status,
    yolo_status: rawTelemetry.yolo_status,
    yolo_confidence: rawTelemetry.yolo_confidence,
  } : null;

  const isLoading = isTelemetryLoading && !rawTelemetry;
  const lastDetectionTime = rawTelemetry?.timestamp ? rawTelemetry.timestamp.split(" ")[1]?.slice(0, 8) : "Baru saja";

  // Sync pump status from gateway
  useEffect(() => {
    if (rawTelemetry?.pump_status) {
      setIsPumpOn(rawTelemetry.pump_status === "ON");
    }
  }, [rawTelemetry?.pump_status]);

  const handleRefresh = () => {
    refetchTelemetry();
    refetchHistory();
  };

  /* ─── 3. Kontrol Relay Pompa (Role Admin Saja) ─── */
  const handleTogglePump = async () => {
    if (!isAdmin || isPumpLoading) return;
    setIsPumpLoading(true);
    const nextState = !isPumpOn;

    try {
      const res = await fetch("/api/actuator/control", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          system,
          actuator: "pump",
          state: nextState ? "ON" : "OFF",
        }),
      });

      if (res.ok) {
        setIsPumpOn(nextState);
      }
    } catch {
      // rollback or keep state
    } finally {
      setIsPumpLoading(false);
    }
  };

  /* ─── 4. Ambang Batas Target Sesuai Komoditas (Sumber Tunggal HYDRO_SYSTEMS) ─── */
  const phTarget = {
    min: systemConfig.thresholds.ph.min,
    max: systemConfig.thresholds.ph.max,
    label: `${systemConfig.thresholds.ph.min} - ${systemConfig.thresholds.ph.max}`,
  };
  const tdsTarget = {
    min: systemConfig.thresholds.tds.min,
    max: systemConfig.thresholds.tds.max,
    label: `${systemConfig.thresholds.tds.min} - ${systemConfig.thresholds.tds.max}`,
  };
  const tempTarget = {
    min: systemConfig.thresholds.temp.min,
    max: systemConfig.thresholds.temp.max,
    label: `${systemConfig.thresholds.temp.min} - ${systemConfig.thresholds.temp.max}`,
  };
  const waterTarget = {
    min: systemConfig.thresholds.water.min,
    max: systemConfig.thresholds.water.max,
    label: "> 50",
  };

  const phStatus = getStatus(telemetry?.ph, phTarget.min, phTarget.max, "ph");
  const tdsStatus = getStatus(telemetry?.tds, tdsTarget.min, tdsTarget.max, "tds");
  const tempStatus = getStatus(telemetry?.suhu_air, tempTarget.min, tempTarget.max, "temp");
  const waterStatus = getStatus(telemetry?.level_air, waterTarget.min, waterTarget.max, "water");

  // Perhitungan statistik tren
  const validTdsList = history.map((h) => h.tds).filter((v): v is number => typeof v === "number");
  const minTds = validTdsList.length ? Math.min(...validTdsList) : "--";
  const maxTds = validTdsList.length ? Math.max(...validTdsList) : "--";
  const avgTds = validTdsList.length ? Math.round(validTdsList.reduce((a, b) => a + b, 0) / validTdsList.length) : "--";

  /* ─── Definisi 4 Sensor Utama Berwarna Khas Tema ─── */
  const sensors = [
    {
      key: "ph",
      label: "Derajat Keasaman (pH)",
      shortLabel: "pH Air",
      stripColor: "bg-[#2e7d32]",
      valueColor: "text-[#2e7d32] dark:text-[#4ade80]",
      value: telemetry?.ph !== null && telemetry?.ph !== undefined ? telemetry.ph.toFixed(2) : "--",
      unit: "pH",
      target: phTarget.label,
      targetUnit: "pH",
      status: phStatus,
      showProgress: false,
    },
    {
      key: "tds",
      label: "Nutrisi (TDS)",
      shortLabel: "TDS Nutrisi",
      stripColor: "bg-[#0284c7]",
      valueColor: "text-[#0284c7] dark:text-[#38bdf8]",
      value: telemetry?.tds !== null && telemetry?.tds !== undefined ? Math.round(telemetry.tds) : "--",
      unit: "PPM",
      target: tdsTarget.label,
      targetUnit: "PPM",
      status: tdsStatus,
      showProgress: false,
    },
    {
      key: "temp",
      label: "Suhu Lingkungan",
      shortLabel: "Suhu Lingkungan",
      stripColor: "bg-[#d97706]",
      valueColor: "text-[#d97706] dark:text-[#fbbf24]",
      value: telemetry?.suhu_air !== null && telemetry?.suhu_air !== undefined ? telemetry.suhu_air.toFixed(1) : "--",
      unit: "°C",
      target: tempTarget.label,
      targetUnit: "°C",
      status: tempStatus,
      showProgress: false,
    },
    {
      key: "level",
      label: "Level Tangki / Tandon",
      shortLabel: "Level Tangki",
      stripColor: "bg-[#0891b2]",
      valueColor: "text-[#0891b2] dark:text-[#22d3ee]",
      value: telemetry?.level_air !== null && telemetry?.level_air !== undefined ? Math.round(telemetry.level_air) : "--",
      unit: "%",
      target: "> 50",
      targetUnit: "%",
      status: waterStatus,
      showProgress: true,
    },
  ];

  return (
    <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-5 space-y-4 sm:space-y-5 overflow-x-hidden">
      {/* ─── SECTION 1: GRID 4 KARTU METRIK KPI DENGAN STRIP WARNA & STATUS KAPSUL ─── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
        {sensors.map((s) => {
          return (
            <div
              key={s.key}
              className="bg-white dark:bg-[#182117] rounded-2xl border border-[#e5ebd9] dark:border-[#263524] shadow-xs p-3 sm:p-5 flex flex-col justify-between transition-all hover:shadow-sm"
            >
              <div>
                {/* Header Kartu: Strip Warna Kapsul & Status Badge */}
                <div className="flex items-start justify-between gap-1 mb-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <div className={`w-1.5 h-4 sm:h-5 rounded-full shrink-0 ${s.stripColor}`} />
                    <span className="text-[10.5px] sm:text-xs font-semibold text-zinc-600 dark:text-zinc-300 uppercase tracking-tight sm:tracking-wide truncate">
                      <span className="sm:hidden">{s.shortLabel}</span>
                      <span className="hidden sm:inline">{s.label}</span>
                    </span>
                  </div>
                  <span
                    className={`inline-block px-1.5 sm:px-2.5 py-0.5 rounded-full text-[9px] sm:text-[10.5px] font-bold border shrink-0 ${STATUS_CAPSULES[s.status.color]}`}
                  >
                    {s.status.label}
                  </span>
                </div>

                {/* Nilai Besar Metrik Berwarna */}
                <div className="flex items-baseline gap-1 mt-1 pl-2 sm:pl-3.5">
                  <span
                    className={`text-2xl sm:text-3xl lg:text-4xl font-black ${s.valueColor} tabular-nums`}
                    style={{ fontFamily: "'Outfit',sans-serif" }}
                  >
                    {s.value}
                  </span>
                  <span className="text-[11px] sm:text-xs font-semibold text-zinc-400 dark:text-zinc-500">
                    {s.unit}
                  </span>
                </div>

                {/* Indikator Memuat Data Asli */}
                {isLoading && !telemetry && (
                  <p className="text-[10px] text-zinc-400 dark:text-zinc-500 flex items-center gap-1 mt-1.5 pl-3.5">
                    <RefreshCw className="w-3 h-3 animate-spin text-[#2e7d32]" /> Memuat data...
                  </p>
                )}

                {/* Progress bar khusus level air tangki */}
                {s.showProgress && (
                  <div className="w-full bg-[#f0f4ea] dark:bg-[#1f2b1e] rounded-full h-1.5 mt-2.5 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{
                        width: `${Math.min(Math.max(telemetry?.level_air ?? 0, 0), 100)}%`,
                        background: "linear-gradient(90deg, #0891b2, #2e7d32)",
                      }}
                    />
                  </div>
                )}
              </div>

              {/* Batas Target Bawah Kartu */}
              <div className="pt-2.5 mt-2.5 border-t border-[#f0f4ea] dark:border-[#263524] text-[10px] sm:text-[11px] text-zinc-500 dark:text-zinc-400 flex justify-between">
                <span>Target:</span>
                <span className="font-bold text-zinc-700 dark:text-zinc-300">
                  {s.target} {s.targetUnit}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* ─── SECTION 1.5: STATUS SIKLUS TANAM (HSS, HST & KALENDER PANEN) ─── */}
      <PlantingStatusBanner />

      {/* ─── SECTION 2: AREA BODY (SPLIT 2 KOLOM 8:4 / LANDSCAPE DESKTOP) ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
        {/* ─── KOLOM KIRI (65-70% / lg:col-span-8): GRAFIK TREN RIWAYAT ─── */}
        <div className="lg:col-span-8 bg-white dark:bg-[#182117] rounded-3xl border border-[#e5ebd9] dark:border-[#263524] shadow-xs p-5 sm:p-6 flex flex-col justify-between">
          <div>
            {/* Header Grafik & Filter Waktu Cepat [1 Jam] [6 Jam] [24 Jam] */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleRefresh}
                  className="w-9 h-9 rounded-xl bg-[#e8f5e9] dark:bg-[#1b2b1a] flex items-center justify-center hover:scale-105 active:scale-95 transition-all cursor-pointer"
                  title="Segarkan data telemetri dan grafik"
                >
                  <TrendingUp className="w-5 h-5 text-[#2e7d32] dark:text-[#4ade80]" />
                </button>
                <div>
                  <h3
                    className="text-sm sm:text-base font-bold text-zinc-900 dark:text-zinc-100"
                    style={{ fontFamily: "'Outfit',sans-serif" }}
                  >
                    Tren Riwayat Telemetri Nutrisi TDS
                  </h3>
                  <p className="text-[11px] text-zinc-400 dark:text-zinc-500 font-medium">
                    Fluktuasi konsentrasi PPM — {plant} ({isDft ? "Talang DFT" : "Menara Vertikal"})
                  </p>
                </div>
              </div>

              {/* Tombol Filter Cepat Kapsul */}
              <div className="flex items-center gap-1 self-start sm:self-auto bg-[#e8f2e6] dark:bg-[#1f2b1e] p-1 rounded-full">
                {[
                  { label: "1 Jam", value: 1 },
                  { label: "6 Jam", value: 6 },
                  { label: "24 Jam", value: 24 },
                ].map((f) => (
                  <button
                    key={f.value}
                    type="button"
                    onClick={() => setHistoryHours(f.value)}
                    className={`px-3 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                      historyHours === f.value
                        ? "bg-[#2e7d32] text-white shadow-xs"
                        : "text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Container Recharts Responsif */}
            <div className="w-full h-56 sm:h-64 pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={history} margin={{ top: 10, right: 10, left: -22, bottom: 0 }}>
                  <defs>
                    <linearGradient id="chartGradientTds" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2e7d32" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#2e7d32" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="time" stroke="#a1a1aa" fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis
                    stroke="#a1a1aa"
                    fontSize={10}
                    domain={isDft ? [600, 1400] : [400, 1000]}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="bg-white dark:bg-[#182117] border border-[#e5ebd9] dark:border-[#263524] px-3 py-2 rounded-xl shadow-md text-xs">
                            <p className="text-zinc-400 dark:text-zinc-500 flex items-center gap-1 font-mono">
                              <Clock size={10} />
                              {payload[0].payload.time}
                            </p>
                            <p className="font-extrabold text-[#2e7d32] dark:text-[#4ade80] mt-0.5">
                              TDS: {payload[0].value} PPM
                            </p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="tds"
                    stroke="#2e7d32"
                    strokeWidth={2.4}
                    fill="url(#chartGradientTds)"
                    dot={{ r: 2.5, fill: "#2e7d32" }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Kotak Ringkasan Statistik ala Referensi Gambar (Min, Rata-rata, Max) */}
          <div className="grid grid-cols-3 gap-2.5 pt-4 mt-2 border-t border-[#f0f4ea] dark:border-[#263524] text-center text-xs">
            <div className="py-2.5 px-2 rounded-2xl bg-[#f7f9f2] dark:bg-[#151d14] border border-[#e5ebd9] dark:border-[#263524]">
              <span className="text-zinc-400 dark:text-zinc-500 block text-[10.5px] font-medium">Minimum</span>
              <span className="font-black text-[#0284c7] dark:text-[#38bdf8] text-sm sm:text-base">{minTds} PPM</span>
            </div>
            <div className="py-2.5 px-2 rounded-2xl bg-[#f7f9f2] dark:bg-[#151d14] border border-[#e5ebd9] dark:border-[#263524]">
              <span className="text-zinc-400 dark:text-zinc-500 block text-[10.5px] font-medium">Rata-rata</span>
              <span className="font-black text-[#2e7d32] dark:text-[#4ade80] text-sm sm:text-base">{avgTds} PPM</span>
            </div>
            <div className="py-2.5 px-2 rounded-2xl bg-[#f7f9f2] dark:bg-[#151d14] border border-[#e5ebd9] dark:border-[#263524]">
              <span className="text-zinc-400 dark:text-zinc-500 block text-[10.5px] font-medium">Maksimum</span>
              <span className="font-black text-[#dc2626] dark:text-[#f87171] text-sm sm:text-base">{maxTds} PPM</span>
            </div>
          </div>
        </div>

        {/* ─── KOLOM KANAN (30-35% / lg:col-span-4): LIVE CAM + AI YOLO + KONTROL ─── */}
        <div className="lg:col-span-4 space-y-4">
          {/* 1. KOTAK STREAM LIVE CAMERA */}
          <div className="bg-white dark:bg-[#182117] rounded-3xl border border-[#e5ebd9] dark:border-[#263524] shadow-xs p-4 sm:p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                <Video className="w-4 h-4 text-zinc-600 dark:text-zinc-300" />
                <h3
                  className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-zinc-100"
                  style={{ fontFamily: "'Outfit',sans-serif" }}
                >
                  Live Camera — {plant}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsStreamOn(!isStreamOn)}
                className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#f0f4ea] dark:bg-[#1f2b1e] text-zinc-600 dark:text-zinc-300 hover:bg-[#e5ebd9] dark:hover:bg-[#263524] transition-colors cursor-pointer"
              >
                {isStreamOn ? <EyeOff size={12} /> : <Eye size={12} />}
                <span>{isStreamOn ? "Off" : "On"}</span>
              </button>
            </div>

            {/* Viewport Video 16:9 */}
            <div className="relative aspect-video rounded-2xl overflow-hidden bg-zinc-950 flex items-center justify-center shadow-inner">
              {isStreamOn ? (
                <>
                  <img
                    src={cameraUrl}
                    alt={`Streaming Kamera ${plant}`}
                    className="w-full h-full object-contain"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                      const fallback = e.currentTarget.parentElement?.querySelector(".stream-fallback");
                      if (fallback) (fallback as HTMLElement).style.display = "flex";
                    }}
                  />
                  <div className="stream-fallback absolute inset-0 hidden items-center justify-center flex-col gap-1.5 p-3 text-center">
                    <Video className="w-6 h-6 text-zinc-600" />
                    <span className="text-[11px] text-zinc-300 font-medium">Kamera Raspberry Pi Standby</span>
                    <span className="text-[10px] text-zinc-500">Stream aktif saat kamera terhubung</span>
                  </div>
                  {/* Badge LIVE MJPEG */}
                  <div className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-black/75 backdrop-blur-sm text-[10px] font-bold text-white flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                    LIVE MJPEG
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center gap-1.5 text-zinc-500 p-4">
                  <EyeOff className="w-5 h-5" />
                  <span className="text-[11px]">Stream dinonaktifkan</span>
                </div>
              )}
            </div>
          </div>

          {/* 2. PANEL HASIL KLASIFIKASI AI (YOLO) */}
          <div className="bg-white dark:bg-[#182117] rounded-3xl border border-[#e5ebd9] dark:border-[#263524] shadow-xs p-4 sm:p-5">
            <div className="flex items-center justify-between mb-2.5">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-[#e8f5e9] dark:bg-[#1b2b1a] flex items-center justify-center text-[#2e7d32] dark:text-[#4ade80]">
                  <Sparkles size={14} />
                </div>
                <div>
                  <h3
                    className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-zinc-100"
                    style={{ fontFamily: "'Outfit',sans-serif" }}
                  >
                    Deteksi AI (YOLO)
                  </h3>
                  <p className="text-[10px] text-zinc-400 dark:text-zinc-500">Klasifikasi visual daun {plant}</p>
                </div>
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-[#e8f5e9] dark:bg-[#1b2b1a] text-[#2e7d32] dark:text-[#4ade80] border border-[#c8e6c9] dark:border-[#2d472c]">
                {telemetry?.yolo_confidence ? `${Math.round(telemetry.yolo_confidence * 100)}% Match` : "98.4% Confidence"}
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#f7f9f2] dark:bg-[#151d14] border border-[#e5ebd9] dark:border-[#263524]">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-semibold text-zinc-400 dark:text-zinc-500 block uppercase tracking-wider">
                    Kondisi Kanopi Daun
                  </span>
                  <span
                    className="text-sm font-bold text-[#2e7d32] dark:text-[#4ade80]"
                    style={{ fontFamily: "'Outfit',sans-serif" }}
                  >
                    {telemetry?.yolo_status || (isDft ? "Daun Sehat (Bebas Klorosis)" : "Daun Sehat (Bebas Tip-burn)")}
                  </span>
                </div>
                <CheckCircle2 size={18} className="text-[#2e7d32] dark:text-[#4ade80]" />
              </div>

              <div className="mt-2.5 pt-2 border-t border-[#e5ebd9] dark:border-[#263524] flex items-center justify-between text-[10px] text-zinc-400 dark:text-zinc-500">
                <span>Update Terakhir:</span>
                <span className="font-mono font-semibold text-zinc-600 dark:text-zinc-300">{lastDetectionTime}</span>
              </div>
            </div>
          </div>

          {/* 3. PANEL KONTROL AKTUATOR CEPAT (DIPROTEKSI ROLE ADMIN) */}
          <div className="bg-white dark:bg-[#182117] rounded-3xl border border-[#e5ebd9] dark:border-[#263524] shadow-xs p-4 sm:p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                    isPumpOn
                      ? "bg-[#e8f5e9] dark:bg-[#1b2b1a] text-[#2e7d32] dark:text-[#4ade80]"
                      : "bg-[#f0f4ea] dark:bg-[#1f2b1e] text-zinc-400 dark:text-zinc-500"
                  }`}
                >
                  <Power className="w-4 h-4" />
                </div>
                <div>
                  <h3
                    className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-zinc-100"
                    style={{ fontFamily: "'Outfit',sans-serif" }}
                  >
                    Solenoid Valve Air Bersih
                  </h3>
                  <p className="text-[10px] text-zinc-400 dark:text-zinc-500">Relay pengisian air {plant}</p>
                </div>
              </div>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                  isPumpOn
                    ? "bg-[#e8f5e9] dark:bg-[#1b2b1a] text-[#2e7d32] dark:text-[#4ade80] border-[#c8e6c9] dark:border-[#2d472c]"
                    : "bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 border-zinc-200 dark:border-zinc-700"
                }`}
              >
                {isPumpOn ? "TERBUKA" : "STANDBY"}
              </span>
            </div>

            {/* Proteksi Role: Admin Aktif Penuh vs User Terkunci/Disabled */}
            {isAdmin ? (
              <button
                type="button"
                onClick={handleTogglePump}
                disabled={isPumpLoading}
                className={`w-full min-h-[44px] rounded-2xl text-xs font-bold text-white transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs active:scale-98 disabled:opacity-50 disabled:cursor-not-allowed ${
                  isPumpOn
                    ? "bg-[#dc2626] hover:bg-[#b91c1c]"
                    : "bg-[#2e7d32] hover:bg-[#256628]"
                }`}
              >
                <Power className={`w-4 h-4 ${isPumpLoading ? "animate-spin" : ""}`} />
                <span>{isPumpOn ? "Tutup Valve Air" : "Buka Valve Air"}</span>
              </button>
            ) : (
              <div className="space-y-1.5">
                <button
                  type="button"
                  disabled
                  className="w-full min-h-[44px] rounded-2xl bg-[#f0f4ea] dark:bg-[#1f2b1e] text-zinc-400 dark:text-zinc-500 flex items-center justify-center gap-2 text-xs font-medium cursor-not-allowed border border-[#e5ebd9] dark:border-[#263524]"
                >
                  <Lock size={13} />
                  <span>Kontrol Dinonaktifkan</span>
                </button>
                <p className="text-[10.5px] text-zinc-500 dark:text-zinc-400 text-center leading-tight">
                  Mode pantau saja. Hak akses kontrol aktuator dibatasi untuk Admin.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
