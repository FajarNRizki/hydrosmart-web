"use client";

import { useState, useMemo, useEffect } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Sprout,
  Layers,
  Clock,
  CheckCircle2,
  ArrowRight,
  RotateCcw,
  Leaf,
  Sparkles,
  Sun,
  Award,
  AlertTriangle,
  Droplets,
  Database,
  Download,
} from "lucide-react";
import { usePlantingSchedule } from "@/context/PlantingScheduleContext";
import { useHydroSystem } from "@/context/HydroSystemContext";
import {
  CropType,
  CROP_PRESETS,
  parseLocalDate,
  formatDateISO,
  formatDateID,
  formatDateWithDayID,
  formatDayMonthID,
  getTodayISO,
  getDayStatusOnCalendar,
  CalendarDayStage,
} from "@/lib/planting-schedule";

const MONTH_NAMES_ID = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

const WEEKDAYS_ID = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

const STAGE_CELL_STYLES: Record<CalendarDayStage, string> = {
  outside: "bg-transparent hover:bg-[#f0f4ea] dark:hover:bg-[#1f2b1e] text-zinc-700 dark:text-zinc-300 border-transparent",
  sow: "bg-amber-500 text-white font-black border-amber-600 shadow-xs",
  nursery: "bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-200 border-amber-200/70 dark:border-amber-800/40",
  transplant: "bg-cyan-600 text-white font-black border-cyan-700 shadow-xs",
  vegetative: "bg-[#eef5e6] dark:bg-[#192818] text-[#2e7d32] dark:text-[#86efac] border-[#d5e4c2]/80 dark:border-[#263c24]",
  harvest_window: "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 border-emerald-300 dark:border-emerald-700 font-bold",
  harvest_target: "bg-[#2e7d32] text-white font-black border-[#1b5e20] shadow-sm",
};

export default function PlantingCalendar() {
  const { activeSystem } = useHydroSystem();
  const {
    cropSchedules,
    cropMetrics,
    activeSchedule,
    activeMetrics,
    syncStatus,
    updateSchedule,
    updateCropSchedule,
    setActiveCrop,
    setActiveSowDate,
    resetCropToDefault,
  } = usePlantingSchedule();

  const isDft = activeSystem === "DFT";
  const todayISO = getTodayISO();

  const initialSowDate = parseLocalDate(activeSchedule.sowDate);
  const [viewYear, setViewYear] = useState(initialSowDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialSowDate.getMonth());
  const [selectedDayISO, setSelectedDayISO] = useState<string>(activeSchedule.sowDate);

  // Sync visible calendar month whenever active system, active crop, or its sow date changes
  useEffect(() => {
    const d = parseLocalDate(activeSchedule.sowDate);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
    setSelectedDayISO(activeSchedule.sowDate);
  }, [activeSystem, activeSchedule.cropType, activeSchedule.sowDate]);

  const jumpToMonthOf = (dateStr: string) => {
    const d = parseLocalDate(dateStr);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
    setSelectedDayISO(dateStr);
  };

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  // Build Monday-first monthly calendar grid (leading/trailing padding slots)
  const calendarDays = useMemo(() => {
    const firstOfMonth = new Date(viewYear, viewMonth, 1);
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    // Convert JS getDay (0=Sun..6=Sat) to Monday=0..Sunday=6
    const startOffset = (firstOfMonth.getDay() + 6) % 7;

    const cells: Array<{ dateISO: string; dayNum: number; isCurrentMonth: boolean }> = [];

    // Leading days from previous month
    const prevMonthLastDay = new Date(viewYear, viewMonth, 0).getDate();
    for (let i = startOffset - 1; i >= 0; i--) {
      const d = new Date(viewYear, viewMonth - 1, prevMonthLastDay - i);
      cells.push({
        dateISO: formatDateISO(d),
        dayNum: d.getDate(),
        isCurrentMonth: false,
      });
    }

    // Days in active month
    for (let day = 1; day <= daysInMonth; day++) {
      const d = new Date(viewYear, viewMonth, day);
      cells.push({
        dateISO: formatDateISO(d),
        dayNum: day,
        isCurrentMonth: true,
      });
    }

    // Trailing days to complete weeks cleanly
    const remainder = cells.length % 7;
    if (remainder > 0) {
      const needed = 7 - remainder;
      for (let i = 1; i <= needed; i++) {
        const d = new Date(viewYear, viewMonth + 1, i);
        cells.push({
          dateISO: formatDateISO(d),
          dayNum: i,
          isCurrentMonth: false,
        });
      }
    }

    return cells;
  }, [viewYear, viewMonth]);

  const selectedDayInfo = useMemo(
    () => getDayStatusOnCalendar(selectedDayISO, activeSchedule),
    [selectedDayISO, activeSchedule]
  );

  const applySeladaOct1Example = () => {
    updateSchedule(activeSystem, {
      cropType: "selada",
      sowDate: "2026-10-01",
      customTotalHss: 45,
    });
    setViewYear(2026);
    setViewMonth(9); // Oktober (0-indexed)
    setSelectedDayISO("2026-10-01");
  };

  const applyStartToday = () => {
    setActiveSowDate(todayISO);
    jumpToMonthOf(todayISO);
  };

  const handleExportScheduleCsv = () => {
    const headers = [
      "Komoditas",
      "Tanggal Semai (0 HSS)",
      "Pindah Tanam (14 HSS / 0 HST)",
      "Target Panen",
      "Target Total (HSS)",
      "Usia Saat Ini (HSS)",
      "Usia Tanam (HST)",
      "Fase",
    ];
    const rows = (Object.keys(CROP_PRESETS) as CropType[]).map((key) => {
      const m = cropMetrics[key];
      return [
        `"${m.preset.name}"`,
        m.sowDate,
        m.transplantDate,
        m.harvestTargetDate,
        m.totalTargetHss,
        m.isBeforeSow ? 0 : m.hss,
        m.isBeforeSow || m.isNurseryPhase ? 0 : m.hst,
        `"${m.phaseLabel}"`,
      ].join(",");
    });
    const csv = "\uFEFF" + [headers.join(","), ...rows].join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `HydroSmart_Jadwal_Tanam_${todayISO}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const {
    preset,
    sowDate,
    transplantDate,
    harvestTargetDate,
    harvestWindowStart,
    harvestWindowEnd,
    totalTargetHss,
    totalTargetHst,
    hss,
    hst,
    isBeforeSow,
    isNurseryPhase,
    isHarvestReady,
    isOverdue,
    progressPercent,
    phaseLabel,
    phaseDetail,
  } = activeMetrics;

  return (
    <div className="w-full max-w-7xl mx-auto space-y-5 sm:space-y-6">
      {/* ─── 1. HEADER BANNER KALENDER TANAM ─── */}
      <div className="bg-white dark:bg-[#182117] rounded-3xl border border-[#e5ebd9] dark:border-[#263524] shadow-xs p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3.5">
          <div
            className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
              isDft ? "bg-[#e8f5e9] dark:bg-[#1b2b1a]" : "bg-[#e0f2f1] dark:bg-[#132c25]"
            }`}
          >
            <CalendarDays
              className={`w-5 h-5 ${
                isDft ? "text-[#2e7d32] dark:text-[#4ade80]" : "text-[#059669] dark:text-[#34d399]"
              }`}
            />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2
                className="text-lg sm:text-xl font-bold text-zinc-900 dark:text-zinc-100"
                style={{ fontFamily: "'Outfit',sans-serif" }}
              >
                Kalender Tanam, HSS & HST
              </h2>
              <span
                className={`px-3 py-0.5 rounded-full text-xs font-bold border flex items-center gap-1.5 ${
                  isDft
                    ? "bg-[#e8f5e9] dark:bg-[#1b2b1a] text-[#2e7d32] dark:text-[#4ade80] border-[#c8e6c9] dark:border-[#2d472c]"
                    : "bg-[#e0f2f1] dark:bg-[#132c25] text-[#059669] dark:text-[#34d399] border-[#a7f3d0] dark:border-[#1d4d3e]"
                }`}
              >
                {isDft ? <Sprout size={12} /> : <Layers size={12} />}
                <span>{isDft ? "Modul DFT" : "Modul Vertikal"}</span>
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-bold border flex items-center gap-1 ${
                  syncStatus === "synced"
                    ? "bg-[#e8f5e9] dark:bg-[#1b2b1a] text-[#2e7d32] dark:text-[#4ade80] border-[#c8e6c9] dark:border-[#2d472c]"
                    : "bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800"
                }`}
                title={
                  syncStatus === "synced"
                    ? "Jadwal semai tersinkron ke database server Raspberry Pi 3"
                    : "Tersimpan di browser lokal (sinkronisasi otomatis aktif saat endpoint server /api/planting-schedule tersedia)"
                }
              >
                <Database size={11} />
                <span>
                  {syncStatus === "synced"
                    ? "Server RPi Tersinkron"
                    : syncStatus === "syncing"
                    ? "Menyinkronkan..."
                    : "Simpan Lokal Browser"}
                </span>
              </span>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
              Otomatis hitung Hari Setelah Semai (HSS), Hari Setelah Tanam (HST), dan jadwal panen sesuai jenis komoditas.
            </p>
          </div>
        </div>

        {/* Quick Preset Actions */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={applySeladaOct1Example}
            className="px-3.5 py-2 rounded-xl text-xs font-bold bg-[#f7f9f2] dark:bg-[#1f2b1e] text-[#2e7d32] dark:text-[#4ade80] border border-[#c8e6c9] dark:border-[#2d472c] hover:bg-[#e8f5e9] dark:hover:bg-[#253d24] transition-all cursor-pointer flex items-center gap-1.5"
          >
            <Sparkles size={13} />
            <span>Simulasi Selada (1 Okt → 15 Nov)</span>
          </button>
          <button
            type="button"
            onClick={applyStartToday}
            className="px-3.5 py-2 rounded-xl text-xs font-bold bg-[#2e7d32] hover:bg-[#256628] text-white transition-all cursor-pointer shadow-xs flex items-center gap-1.5"
          >
            <Clock size={13} />
            <span>Semai Hari Ini</span>
          </button>
          <button
            type="button"
            onClick={handleExportScheduleCsv}
            className="px-3.5 py-2 rounded-xl text-xs font-bold bg-white dark:bg-[#1f2b1e] text-zinc-700 dark:text-zinc-200 border border-[#e5ebd9] dark:border-[#263524] hover:bg-[#f0f4ea] dark:hover:bg-[#253d24] transition-all cursor-pointer flex items-center gap-1.5"
            title="Unduh catatan jadwal semai seluruh tanaman ke file CSV"
          >
            <Download size={13} />
            <span>Ekspor Jadwal</span>
          </button>
        </div>
      </div>

      {/* ─── 2. SPLIT LANDSCAPE GRID (KIRI: KONFIGURASI & HSS/HST | KANAN: KALENDER INTERAKTIF) ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
        {/* KOLOM KIRI (5/12): SETUP TANAMAN, TANGGAL & KARTU HSS/HST */}
        <div className="lg:col-span-5 space-y-5">
          {/* Panel Pilih Jenis Tanaman & Tanggal Semai */}
          <div className="bg-white dark:bg-[#182117] rounded-3xl border border-[#e5ebd9] dark:border-[#263524] shadow-xs p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3
                className="text-sm sm:text-base font-bold text-zinc-900 dark:text-zinc-100"
                style={{ fontFamily: "'Outfit',sans-serif" }}
              >
                Atur Jadwal & Komoditas
              </h3>
              <button
                type="button"
                onClick={() => resetCropToDefault(activeSchedule.cropType)}
                className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 hover:text-[#2e7d32] dark:hover:text-[#4ade80] flex items-center gap-1 cursor-pointer"
                title={`Reset jadwal ${preset.shortName} ke default`}
              >
                <RotateCcw size={12} />
                <span>Reset {preset.shortName}</span>
              </button>
            </div>

            {/* Pilihan 3 Jenis Tanaman */}
            <div className="space-y-2">
              <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 block">
                1. Pilih Tanaman (Jadwal Terpisah per Tanaman)
              </label>
              <div className="grid grid-cols-1 gap-2">
                {(Object.keys(CROP_PRESETS) as CropType[]).map((key) => {
                  const item = CROP_PRESETS[key];
                  const itemSchedule = cropSchedules[key];
                  const selected = activeSchedule.cropType === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setActiveCrop(key)}
                      className={`w-full text-left p-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                        selected
                          ? "bg-[#e8f5e9] dark:bg-[#1b2b1a] border-[#2e7d32] dark:border-[#4ade80] shadow-2xs"
                          : "bg-[#f7f9f2] dark:bg-[#131b12] border-[#e5ebd9] dark:border-[#263524] hover:border-[#c8e6c9] dark:hover:border-[#364d33]"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-zinc-100">
                            {item.name}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[9.5px] font-bold ${
                              key === "pakcoy"
                                ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300"
                                : key === "caisim"
                                ? "bg-sky-100 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300"
                                : "bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300"
                            }`}
                          >
                            {item.speedTag}
                          </span>
                        </div>
                        <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                          Semai: <strong className="text-zinc-700 dark:text-zinc-300">{formatDateID(itemSchedule.sowDate, true)}</strong> • Panen {item.hstMin}–{item.hstMax} HST
                        </p>
                      </div>
                      <span
                        className={`text-xs font-black px-2.5 py-1 rounded-xl shrink-0 tabular-nums ${
                          selected
                            ? "bg-[#2e7d32] text-white"
                            : "bg-white dark:bg-[#182117] text-zinc-600 dark:text-zinc-300 border border-[#e5ebd9] dark:border-[#263524]"
                        }`}
                      >
                        {itemSchedule.customTotalHss || item.targetTotalHss} Hr
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Input Tanggal Semai & Target Total Hari */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <label className="block bg-[#f7f9f2] dark:bg-[#131b12] p-3 rounded-2xl border border-[#e5ebd9] dark:border-[#263524]">
                <span className="text-[10.5px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 block mb-1">
                  2. Tgl Semai ({preset.shortName})
                </span>
                <input
                  type="date"
                  value={sowDate}
                  onChange={(e) => {
                    if (e.target.value) {
                      updateCropSchedule(activeSchedule.cropType, { sowDate: e.target.value });
                      jumpToMonthOf(e.target.value);
                    }
                  }}
                  className="w-full bg-transparent text-sm font-bold text-zinc-900 dark:text-zinc-100 focus:outline-none cursor-pointer"
                />
              </label>

              <label className="block bg-[#f7f9f2] dark:bg-[#131b12] p-3 rounded-2xl border border-[#e5ebd9] dark:border-[#263524]">
                <span className="text-[10.5px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 block mb-1">
                  Target Panen (Total HSS)
                </span>
                <div className="flex items-center justify-between gap-2">
                  <input
                    type="number"
                    min={20}
                    max={90}
                    value={totalTargetHss}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      if (!Number.isNaN(val) && val >= 20 && val <= 90) {
                        updateCropSchedule(activeSchedule.cropType, { customTotalHss: val });
                      }
                    }}
                    className="w-16 bg-transparent text-sm font-black text-[#2e7d32] dark:text-[#4ade80] focus:outline-none tabular-nums"
                  />
                  <span className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
                    Hari ({totalTargetHst} HST)
                  </span>
                </div>
              </label>
            </div>
          </div>

          {/* Kartu Ringkasan HSS, HST & Milestone Tanggal */}
          <div className="bg-white dark:bg-[#182117] rounded-3xl border border-[#e5ebd9] dark:border-[#263524] shadow-xs p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3
                className="text-sm font-bold text-zinc-900 dark:text-zinc-100"
                style={{ fontFamily: "'Outfit',sans-serif" }}
              >
                Status Usia Tanaman Saat Ini
              </h3>
              <span className="text-[11px] font-semibold text-zinc-400 dark:text-zinc-500">
                Acuan: {formatDayMonthID(todayISO)}
              </span>
            </div>

            {/* 2 Kartu Angka HSS & HST */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-[#fff8e1] dark:bg-[#231e10] border border-[#fde68a] dark:border-[#4d3a14] rounded-2xl p-4 text-center">
                <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#b45309] dark:text-[#fbbf24]">
                  HSS (Setelah Semai)
                </span>
                <div className="my-1 flex items-baseline justify-center gap-1">
                  <span
                    className="text-3xl sm:text-4xl font-black text-[#b45309] dark:text-[#fbbf24] tabular-nums"
                    style={{ fontFamily: "'Outfit',sans-serif" }}
                  >
                    {isBeforeSow ? 0 : hss}
                  </span>
                  <span className="text-xs font-bold text-[#b45309]/80 dark:text-[#fbbf24]/80">Hari</span>
                </div>
                <span className="text-[10.5px] text-amber-800/80 dark:text-amber-300/80 font-medium">
                  Masa semai: {preset.semaiDays} hari
                </span>
              </div>

              <div className="bg-[#e8f5e9] dark:bg-[#152414] border border-[#c8e6c9] dark:border-[#2d472c] rounded-2xl p-4 text-center">
                <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#2e7d32] dark:text-[#4ade80]">
                  HST (Setelah Tanam)
                </span>
                <div className="my-1 flex items-baseline justify-center gap-1">
                  <span
                    className="text-3xl sm:text-4xl font-black text-[#2e7d32] dark:text-[#4ade80] tabular-nums"
                    style={{ fontFamily: "'Outfit',sans-serif" }}
                  >
                    {isBeforeSow || isNurseryPhase ? 0 : hst}
                  </span>
                  <span className="text-xs font-bold text-[#2e7d32]/80 dark:text-[#4ade80]/80">Hari</span>
                </div>
                <span className="text-[10.5px] text-emerald-800/80 dark:text-emerald-300/80 font-medium">
                  Panen ideal: {preset.hstMin}–{preset.hstMax} HST
                </span>
              </div>
            </div>

            {/* Info Fase Saat Ini */}
            <div className="p-3.5 rounded-2xl bg-[#f7f9f2] dark:bg-[#131b12] border border-[#e5ebd9] dark:border-[#263524] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5">
                  {isOverdue ? (
                    <AlertTriangle size={14} className="text-red-500" />
                  ) : isHarvestReady ? (
                    <CheckCircle2 size={14} className="text-[#2e7d32] dark:text-[#4ade80]" />
                  ) : (
                    <Leaf size={14} className="text-[#2e7d32] dark:text-[#4ade80]" />
                  )}
                  {phaseLabel}
                </span>
                <span className="text-xs font-black text-[#2e7d32] dark:text-[#4ade80] tabular-nums">
                  {progressPercent}%
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-white dark:bg-[#182117] border border-[#e5ebd9] dark:border-[#263524] overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500 bg-[#2e7d32] dark:bg-[#4ade80]"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <p className="text-[11.5px] text-zinc-600 dark:text-zinc-300 leading-relaxed">
                {phaseDetail}
              </p>
            </div>

            {/* 3 Milestone Tanggal Otomatis */}
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#f7f9f2] dark:bg-[#131b12] border border-[#e5ebd9] dark:border-[#263524] text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                  <span className="font-semibold text-zinc-700 dark:text-zinc-300">1. Mulai Semai (0 HSS)</span>
                </div>
                <button
                  type="button"
                  onClick={() => jumpToMonthOf(sowDate)}
                  className="font-bold text-amber-700 dark:text-amber-400 hover:underline cursor-pointer text-right"
                >
                  {formatDateWithDayID(sowDate, true)}
                </button>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#f7f9f2] dark:bg-[#131b12] border border-[#e5ebd9] dark:border-[#263524] text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-cyan-600" />
                  <span className="font-semibold text-zinc-700 dark:text-zinc-300">2. Pindah Tanam (14 HSS / 0 HST)</span>
                </div>
                <button
                  type="button"
                  onClick={() => jumpToMonthOf(transplantDate)}
                  className="font-bold text-cyan-700 dark:text-cyan-400 hover:underline cursor-pointer text-right"
                >
                  {formatDateWithDayID(transplantDate, true)}
                </button>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#e8f5e9] dark:bg-[#1b2b1a] border border-[#c8e6c9] dark:border-[#2d472c] text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#2e7d32] dark:bg-[#4ade80]" />
                  <span className="font-bold text-[#2e7d32] dark:text-[#4ade80]">
                    3. Target Panen ({totalTargetHss} HSS / {totalTargetHst} HST)
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => jumpToMonthOf(harvestTargetDate)}
                  className="font-black text-[#2e7d32] dark:text-[#4ade80] hover:underline cursor-pointer text-right"
                >
                  {formatDateWithDayID(harvestTargetDate, true)}
                </button>
              </div>

              <p className="text-[11px] text-zinc-400 dark:text-zinc-500 text-center">
                Jendela panen optimal: {formatDateID(harvestWindowStart, true)} – {formatDateID(harvestWindowEnd, true)} ({preset.hstMin}–{preset.hstMax} HST)
              </p>
            </div>
          </div>
        </div>

        {/* KOLOM KANAN (7/12): KALENDER VISUAL BULANAN INTERAKTIF */}
        <div className="lg:col-span-7 bg-white dark:bg-[#182117] rounded-3xl border border-[#e5ebd9] dark:border-[#263524] shadow-xs p-5 sm:p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            {/* Kontrol Navigasi Bulan & Lompat Milestone */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#e5ebd9] dark:border-[#263524]">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrevMonth}
                  aria-label="Bulan sebelumnya"
                  className="w-9 h-9 rounded-xl bg-[#f7f9f2] dark:bg-[#131b12] border border-[#e5ebd9] dark:border-[#263524] flex items-center justify-center text-zinc-700 dark:text-zinc-300 hover:bg-[#e8f5e9] dark:hover:bg-[#1f2b1e] cursor-pointer"
                >
                  <ChevronLeft size={16} />
                </button>
                <h3
                  className="text-base sm:text-lg font-bold text-zinc-900 dark:text-zinc-100 min-w-[150px] text-center"
                  style={{ fontFamily: "'Outfit',sans-serif" }}
                >
                  {MONTH_NAMES_ID[viewMonth]} {viewYear}
                </h3>
                <button
                  type="button"
                  onClick={handleNextMonth}
                  aria-label="Bulan berikutnya"
                  className="w-9 h-9 rounded-xl bg-[#f7f9f2] dark:bg-[#131b12] border border-[#e5ebd9] dark:border-[#263524] flex items-center justify-center text-zinc-700 dark:text-zinc-300 hover:bg-[#e8f5e9] dark:hover:bg-[#1f2b1e] cursor-pointer"
                >
                  <ChevronRight size={16} />
                </button>
              </div>

              {/* Tombol Lompat Cepat ke Bulan Semai / Pindah Tanam / Panen */}
              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => jumpToMonthOf(sowDate)}
                  className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60 hover:opacity-90 cursor-pointer"
                >
                  Semai ({formatDayMonthID(sowDate)})
                </button>
                <button
                  type="button"
                  onClick={() => jumpToMonthOf(transplantDate)}
                  className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-cyan-50 dark:bg-cyan-950/40 text-cyan-700 dark:text-cyan-300 border border-cyan-200 dark:border-cyan-800/60 hover:opacity-90 cursor-pointer"
                >
                  Tanam ({formatDayMonthID(transplantDate)})
                </button>
                <button
                  type="button"
                  onClick={() => jumpToMonthOf(harvestTargetDate)}
                  className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-[#e8f5e9] dark:bg-[#1b2b1a] text-[#2e7d32] dark:text-[#4ade80] border border-[#c8e6c9] dark:border-[#2d472c] hover:opacity-90 cursor-pointer"
                >
                  Panen ({formatDayMonthID(harvestTargetDate)})
                </button>
              </div>
            </div>

            {/* Header Nama Hari */}
            <div className="grid grid-cols-7 gap-1.5 sm:gap-2 text-center">
              {WEEKDAYS_ID.map((day) => (
                <div
                  key={day}
                  className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 py-1"
                >
                  {day}
                </div>
              ))}
            </div>

            {/* Grid Tanggal Bulanan */}
            <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
              {calendarDays.map(({ dateISO, dayNum, isCurrentMonth }) => {
                const info = getDayStatusOnCalendar(dateISO, activeSchedule);
                const isToday = dateISO === todayISO;
                const isSelected = dateISO === selectedDayISO;

                return (
                  <button
                    key={dateISO}
                    type="button"
                    onClick={() => setSelectedDayISO(dateISO)}
                    title={`${formatDateID(dateISO)} — ${info.label}`}
                    className={`min-h-[54px] sm:min-h-[68px] p-1 sm:p-1.5 rounded-xl sm:rounded-2xl border flex flex-col items-center justify-between transition-all cursor-pointer relative ${
                      STAGE_CELL_STYLES[info.stage]
                    } ${!isCurrentMonth ? "opacity-40" : ""} ${
                      isSelected ? "ring-2 ring-zinc-900 dark:ring-white ring-offset-1 dark:ring-offset-[#182117]" : ""
                    } ${
                      isToday && !isSelected
                        ? "ring-2 ring-blue-500/80 dark:ring-sky-400/80"
                        : ""
                    }`}
                  >
                    <div className="w-full flex items-center justify-between">
                      <span className="text-xs sm:text-sm font-bold tabular-nums leading-none">
                        {dayNum}
                      </span>
                      {isToday && (
                        <span
                          className="w-1.5 h-1.5 rounded-full bg-blue-500 dark:bg-sky-400"
                          title="Hari Ini"
                        />
                      )}
                    </div>

                    {/* Label HSS / HST Ringkas di Dalam Kotak Tanggal */}
                    {info.stage !== "outside" && info.hss !== null && (
                      <div className="w-full text-center mt-1">
                        {info.stage === "sow" ? (
                          <span className="block text-[9px] sm:text-[10px] font-black uppercase tracking-tight leading-tight">
                            Semai
                          </span>
                        ) : info.stage === "transplant" ? (
                          <span className="block text-[9px] sm:text-[10px] font-black uppercase tracking-tight leading-tight">
                            0 HST
                          </span>
                        ) : info.stage === "harvest_target" ? (
                          <span className="block text-[9px] sm:text-[10px] font-black uppercase tracking-tight leading-tight">
                            Panen!
                          </span>
                        ) : info.hss < preset.semaiDays ? (
                          <span className="block text-[9px] sm:text-[10px] font-semibold leading-tight opacity-90">
                            {info.hss} HSS
                          </span>
                        ) : (
                          <span className="block text-[9px] sm:text-[10px] font-bold leading-tight">
                            {info.hst} HST
                          </span>
                        )}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Legenda Warna Kalender */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-2 text-[11px] text-zinc-600 dark:text-zinc-400">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-amber-500 inline-block" /> Mulai Semai (0 HSS)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-amber-100 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-700 inline-block" /> Semai (1–13 HSS)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-cyan-600 inline-block" /> Pindah Tanam (0 HST)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-[#eef5e6] dark:bg-[#192818] border border-[#c8e6c9] dark:border-[#2d472c] inline-block" /> Vegetatif
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-[#2e7d32] inline-block" /> Target Panen ({totalTargetHss} HSS)
              </span>
            </div>
          </div>

          {/* Box Detail Tanggal yang Diklik + Tombol Set Tanggal Semai */}
          <div className="p-4 rounded-2xl bg-[#f7f9f2] dark:bg-[#131b12] border border-[#e5ebd9] dark:border-[#263524] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-zinc-100">
                  {formatDateWithDayID(selectedDayISO, false)}
                </span>
                {selectedDayISO === todayISO && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300">
                    Hari Ini
                  </span>
                )}
              </div>
              <p className="text-xs text-zinc-600 dark:text-zinc-300 mt-0.5 font-medium">
                {selectedDayInfo.label}
                {selectedDayInfo.hss !== null && selectedDayInfo.hss >= preset.semaiDays
                  ? ` (Total ${selectedDayInfo.hss} hari sejak semai)`
                  : ""}
              </p>
            </div>

            <button
              type="button"
              onClick={() => updateCropSchedule(activeSchedule.cropType, { sowDate: selectedDayISO })}
              disabled={selectedDayISO === sowDate}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 flex items-center gap-1.5 ${
                selectedDayISO === sowDate
                  ? "bg-zinc-200 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 cursor-default"
                  : "bg-[#2e7d32] hover:bg-[#256628] text-white shadow-2xs active:scale-98"
              }`}
            >
              <Sprout size={13} />
              <span>
                {selectedDayISO === sowDate
                  ? `Tgl Semai ${preset.shortName}`
                  : `Jadikan Tgl Semai ${preset.shortName}`}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* ─── 3. TIMELINE PERBEDAAN PANEN BERDASARKAN HST ─── */}
      <div className="bg-white dark:bg-[#182117] rounded-3xl border border-[#e5ebd9] dark:border-[#263524] shadow-xs p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3
              className="text-base sm:text-lg font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2"
              style={{ fontFamily: "'Outfit',sans-serif" }}
            >
              <Award className="w-5 h-5 text-[#2e7d32] dark:text-[#4ade80]" />
              <span>Timeline Perbedaan Panen Berdasarkan HST</span>
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Karena klasifikasi fase pertumbuhan awal seragam (semai 14 hari + adaptasi + vegetatif), Anda cukup membedakan hari eksekusi panennya pada fase dewasa:
            </p>
          </div>
        </div>

        {/* Visual Alur Fase Seragam */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
          <div className="p-3 rounded-2xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-900/40">
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400 flex items-center gap-1">
              <Sun size={11} /> Fase 1 • Semai
            </span>
            <p className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-zinc-100 mt-1">
              0 – 14 HSS (14 Hari)
            </p>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
              Penyemaian benih di rockwool hingga berdaun sejati.
            </p>
          </div>

          <div className="p-3 rounded-2xl bg-cyan-50/70 dark:bg-cyan-950/20 border border-cyan-200/80 dark:border-cyan-900/40">
            <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-700 dark:text-cyan-400 flex items-center gap-1">
              <Droplets size={11} /> Fase 2 • Adaptasi
            </span>
            <p className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-zinc-100 mt-1">
              0 – 10 HST (15–24 HSS)
            </p>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
              Pindah tanam ke talang DFT / Vertikal & adaptasi akar.
            </p>
          </div>

          <div className="p-3 rounded-2xl bg-[#f7f9f2] dark:bg-[#131b12] border border-[#e5ebd9] dark:border-[#263524]">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#2e7d32] dark:text-[#4ade80] flex items-center gap-1">
              <Leaf size={11} /> Fase 3 • Vegetatif
            </span>
            <p className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-zinc-100 mt-1">
              11 – 19+ HST
            </p>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
              Pembesaran daun maksimal dengan nutrisi PPM penuh.
            </p>
          </div>

          <div className="p-3 rounded-2xl bg-[#e8f5e9] dark:bg-[#1b2b1a] border border-[#c8e6c9] dark:border-[#2d472c]">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#2e7d32] dark:text-[#4ade80] flex items-center gap-1">
              <CheckCircle2 size={11} /> Fase 4 • Panen Dewasa
            </span>
            <p className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-zinc-100 mt-1">
              20 – 35 HST (Variatif)
            </p>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
              Hari eksekusi panen berbeda sesuai jenis sayuran di bawah.
            </p>
          </div>
        </div>

        {/* 3 Kartu Jadwal & Eksekusi Panen Independen per Komoditas */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {(Object.keys(CROP_PRESETS) as CropType[]).map((key) => {
            const crop = CROP_PRESETS[key];
            const m = cropMetrics[key];
            const isCurrent = activeSchedule.cropType === key;

            return (
              <div
                key={key}
                className={`rounded-2xl border p-4 sm:p-5 flex flex-col justify-between transition-all ${
                  isCurrent
                    ? "bg-[#e8f5e9]/60 dark:bg-[#1b2b1a]/80 border-[#2e7d32] dark:border-[#4ade80] shadow-sm"
                    : "bg-[#f7f9f2] dark:bg-[#131b12] border-[#e5ebd9] dark:border-[#263524]"
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          key === "pakcoy"
                            ? "bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300"
                            : key === "caisim"
                            ? "bg-sky-100 dark:bg-sky-950 text-sky-700 dark:text-sky-300"
                            : "bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300"
                        }`}
                      >
                        {crop.speedTag}
                      </span>
                      <h4
                        className="text-base font-bold text-zinc-900 dark:text-zinc-100 mt-1.5"
                        style={{ fontFamily: "'Outfit',sans-serif" }}
                      >
                        {crop.name}
                      </h4>
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      {isCurrent && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#2e7d32] text-white">
                          Aktif
                        </span>
                      )}
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white dark:bg-[#182117] text-zinc-700 dark:text-zinc-300 border border-[#e5ebd9] dark:border-[#263524] tabular-nums">
                        {m.isBeforeSow
                          ? `H-${Math.abs(m.rawDiffFromSow)}`
                          : `${m.hss} HSS • ${m.hst} HST`}
                      </span>
                    </div>
                  </div>

                  {/* Input Tanggal Semai Khusus Tanaman Ini (Tidak Memengaruhi Tanaman Lain) */}
                  <label className="block p-2.5 rounded-xl bg-white dark:bg-[#182117] border border-[#e5ebd9] dark:border-[#263524]">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 flex items-center justify-between">
                      <span>Tanggal Semai {crop.shortName}</span>
                      <span className="text-[#2e7d32] dark:text-[#4ade80] font-semibold normal-case">Independen</span>
                    </span>
                    <input
                      type="date"
                      value={m.sowDate}
                      onChange={(e) => {
                        if (e.target.value) {
                          updateCropSchedule(key, { sowDate: e.target.value });
                        }
                      }}
                      className="w-full bg-transparent text-xs sm:text-sm font-bold text-zinc-900 dark:text-zinc-100 focus:outline-none cursor-pointer mt-0.5"
                    />
                  </label>

                  {/* Rincian Tanggal Lengkap: Mulai Semai, Masa Semai, Pindah Tanam, Siap Panen & Total Umur */}
                  <div className="p-3 rounded-xl bg-white dark:bg-[#182117] border border-[#e5ebd9] dark:border-[#263524] space-y-2 text-xs">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-zinc-500 dark:text-zinc-400 shrink-0">Mulai Semai:</span>
                      <span className="font-bold text-amber-700 dark:text-amber-400 text-right">
                        {formatDateWithDayID(m.sowDate, true)}
                      </span>
                    </div>

                    <div className="flex items-start justify-between gap-2">
                      <span className="text-zinc-500 dark:text-zinc-400 shrink-0">Masa Semai ({crop.semaiDays} Hr):</span>
                      <span className="font-semibold text-zinc-800 dark:text-zinc-200 text-right">
                        {formatDayMonthID(m.sowDate)} – {formatDateID(m.nurseryEndDate, true)}
                      </span>
                    </div>

                    <div className="flex items-start justify-between gap-2">
                      <span className="text-zinc-500 dark:text-zinc-400 shrink-0">Pindah Tanam (0 HST):</span>
                      <span className="font-bold text-cyan-700 dark:text-cyan-400 text-right">
                        {formatDateWithDayID(m.transplantDate, true)}
                      </span>
                    </div>

                    <div className="pt-1.5 mt-1 border-t border-[#e5ebd9] dark:border-[#263524] space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-zinc-500 dark:text-zinc-400 shrink-0">Siap Panen:</span>
                        <span className="font-black text-[#2e7d32] dark:text-[#4ade80] text-right">
                          {formatDateWithDayID(m.harvestTargetDate, true)}
                        </span>
                      </div>
                      <div className="flex items-start justify-between gap-2 text-[11px]">
                        <span className="text-zinc-400 dark:text-zinc-500 shrink-0">Rentang ({crop.hstMin}–{crop.hstMax} HST):</span>
                        <span className="font-semibold text-zinc-600 dark:text-zinc-300 text-right">
                          {formatDateID(m.harvestWindowStart, true)} – {formatDateID(m.harvestWindowEnd, true)}
                        </span>
                      </div>
                    </div>

                    <div className="pt-1.5 mt-1 border-t border-[#e5ebd9] dark:border-[#263524] flex items-center justify-between gap-2">
                      <span className="text-zinc-500 dark:text-zinc-400">Total Umur:</span>
                      <span className="font-black text-zinc-900 dark:text-zinc-100 text-right tabular-nums">
                        {m.totalTargetHss} Hari ({crop.hssMin}–{crop.hssMax} HSS)
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setActiveCrop(key);
                    jumpToMonthOf(m.sowDate);
                  }}
                  className={`w-full mt-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    isCurrent
                      ? "bg-[#2e7d32] text-white"
                      : "bg-white dark:bg-[#182117] text-[#2e7d32] dark:text-[#4ade80] border border-[#c8e6c9] dark:border-[#2d472c] hover:bg-[#e8f5e9] dark:hover:bg-[#1f2b1e]"
                  }`}
                >
                  <span>
                    {isCurrent ? "Sedang Ditampilkan di Kalender" : `Tampilkan ${crop.shortName} di Kalender`}
                  </span>
                  {!isCurrent && <ArrowRight size={13} />}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

