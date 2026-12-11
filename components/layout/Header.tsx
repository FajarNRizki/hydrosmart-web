"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState, useRef } from "react";
import { useTheme } from "next-themes";
import {
  Bell,
  Menu,
  Leaf,
  ShieldCheck,
  UserCheck,
  Sun,
  Moon,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";
import SystemNavbarSwitcher from "./SystemNavbarSwitcher";
import { useAuthRole } from "@/context/AuthRoleContext";
import { useHydroSystem } from "@/context/HydroSystemContext";
import { usePlantingSchedule } from "@/context/PlantingScheduleContext";
import { useTelemetryQuery } from "@/hooks/useTelemetryQuery";
import { HYDRO_SYSTEMS } from "@/lib/hydro-system";

const PAGE_TITLES: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/monitoring": "Monitoring Sensor",
  "/calendar": "Kalender Tanam",
  "/iot-dashboard": "Live Cam & Gateway",
  "/control": "Kontrol Sistem",
  "/history": "Riwayat Data",
  "/profile": "Profil Akun",
  "/about": "Tentang Aplikasi",
};

const MOBILE_PAGE_TITLES: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/monitoring": "Monitoring",
  "/calendar": "Kalender",
  "/iot-dashboard": "Live Cam",
  "/control": "Kontrol",
  "/history": "Riwayat",
  "/profile": "Profil",
  "/about": "Tentang",
};

interface HeaderProps {
  onMenuOpen: () => void;
  userRole?: "admin" | "user";
}

export default function Header({ onMenuOpen }: HeaderProps) {
  const pathname = usePathname();
  const title = PAGE_TITLES[pathname] ?? "HydroSmart";
  const mobileTitle = MOBILE_PAGE_TITLES[pathname] ?? title;
  const { isAdmin, toggleRole } = useAuthRole();
  const { activeSystem } = useHydroSystem();
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const [readAlerts, setReadAlerts] = useState<Record<string, boolean>>({});
  const bellRef = useRef<HTMLDivElement>(null);

  // Read telemetry and planting cycle for live alerts
  const { data: telemetry } = useTelemetryQuery(activeSystem);
  const { activeMetrics } = usePlantingSchedule();

  useEffect(() => {
    setMounted(true);
  }, []);

  // Close notifications popover on click outside
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (bellRef.current && !bellRef.current.contains(e.target as Node)) {
        setBellOpen(false);
      }
    }
    if (bellOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [bellOpen]);

  const isDark = mounted && (theme === "dark" || resolvedTheme === "dark");

  const toggleTheme = () => {
    setTheme(isDark ? "light" : "dark");
  };

  // Generate dynamic alerts based on live sensor readings
  const alerts: Array<{
    id: string;
    type: "warning" | "success" | "info";
    title: string;
    desc: string;
    time: string;
  }> = [];

  const sysCfg = activeSystem === "VERTICAL" ? HYDRO_SYSTEMS.vertikal : HYDRO_SYSTEMS.dft;

  if (telemetry) {
    const { ph: phThr, tds: tdsThr, temp: tempThr } = sysCfg.thresholds;

    if (telemetry.ph !== null && (telemetry.ph < phThr.min || telemetry.ph > phThr.max)) {
      alerts.push({
        id: "alert-ph",
        type: "warning",
        title: `pH Di Luar Rentang Ideal (${telemetry.ph.toFixed(2)})`,
        desc: `Nilai pH ${activeSystem} berada di luar target ${phThr.label}. Periksa larutan nutrisi.`,
        time: "Baru saja",
      });
    }

    const tempVal = telemetry.suhu_air ?? telemetry.temperature ?? null;
    if (tempVal !== null && (tempVal < tempThr.min || tempVal > tempThr.max)) {
      alerts.push({
        id: "alert-temp",
        type: "warning",
        title: `Suhu Lingkungan Di Luar Batas (${tempVal.toFixed(1)} °C)`,
        desc: `Suhu lingkungan modul ${activeSystem} berada di luar rentang ideal ${tempThr.label}.`,
        time: "Baru saja",
      });
    }

    if (telemetry.level_air !== null && telemetry.level_air < 30) {
      alerts.push({
        id: "alert-water",
        type: "warning",
        title: `Level Tangki Air Kritis (${Math.round(telemetry.level_air)}%)`,
        desc: "Ketinggian larutan nutrisi tandon di bawah batas aman 30%.",
        time: "Baru saja",
      });
    }

    if (telemetry.tds !== null && (telemetry.tds < tdsThr.min || telemetry.tds > tdsThr.max)) {
      alerts.push({
        id: "alert-tds",
        type: "warning",
        title: `Nutrisi TDS Di Luar Target (${Math.round(telemetry.tds)} PPM)`,
        desc: `Konsentrasi TDS ${activeSystem} berada di luar target ideal ${tdsThr.label}.`,
        time: "Baru saja",
      });
    }
  }

  // Planting schedule milestone notice (HSS / HST)
  if (!activeMetrics.isBeforeSow) {
    if (activeMetrics.isOverdue || activeMetrics.isHarvestReady) {
      alerts.push({
        id: `planting-harvest-${activeSystem}-${activeMetrics.hss}`,
        type: activeMetrics.isOverdue ? "warning" : "success",
        title: activeMetrics.isOverdue
          ? `${activeMetrics.preset.shortName} Lewat Masa Panen Optimal (${activeMetrics.hss} HSS)`
          : `${activeMetrics.preset.shortName} Masuk Masa Panen (${activeMetrics.hst} HST)`,
        desc: activeMetrics.phaseDetail,
        time: `${activeMetrics.hss} HSS`,
      });
    } else if (activeMetrics.hss === activeMetrics.preset.semaiDays) {
      alerts.push({
        id: `planting-transplant-${activeSystem}`,
        type: "warning",
        title: `Waktunya Pindah Tanam ${activeMetrics.preset.shortName} (14 HSS / 0 HST)`,
        desc: activeMetrics.phaseDetail,
        time: "Hari ini",
      });
    } else {
      alerts.push({
        id: `planting-info-${activeSystem}`,
        type: "success",
        title: `Usia ${activeMetrics.preset.shortName}: ${activeMetrics.hss} HSS / ${activeMetrics.hst} HST`,
        desc: activeMetrics.phaseDetail,
        time: `${activeMetrics.progressPercent}%`,
      });
    }
  }

  // Always have standard system operational notice
  alerts.push({
    id: "system-ok",
    type: "success",
    title: "Sistem Hidroponik Beroperasi Normal",
    desc: `ESP32 Telemetri & Gateway Raspberry Pi terhubung pada modul ${activeSystem}.`,
    time: "Aktif",
  });

  const unreadAlerts = alerts.filter((a) => !readAlerts[a.id] && a.type === "warning");
  const hasUnread = unreadAlerts.length > 0;

  const handleMarkAllRead = () => {
    const nextRead: Record<string, boolean> = {};
    alerts.forEach((a) => (nextRead[a.id] = true));
    setReadAlerts(nextRead);
  };

  return (
    <header className="fixed top-0 left-0 right-0 md:left-60 lg:left-64 z-40 transition-all duration-200">
      <div className="w-full bg-white/95 dark:bg-[#161d15]/95 backdrop-blur-md border-b border-[#e5ebd9] dark:border-[#263524] shadow-2xs">
        <div className="max-w-7xl mx-auto flex items-center justify-between px-2.5 sm:px-4 h-14 gap-1.5 sm:gap-2">
          {/* Left: Mobile Menu Toggle + Title */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0 flex-shrink">
            <button
              onClick={onMenuOpen}
              className="w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center rounded-lg transition-colors hover:bg-[#f0f4ea] dark:hover:bg-[#1f2b1e] active:scale-95 md:hidden cursor-pointer shrink-0"
              aria-label="Buka menu navigasi"
            >
              <Menu className="w-5 h-5 text-zinc-600 dark:text-zinc-300" />
            </button>

            <div className="flex items-center gap-1.5 min-w-0">
              {pathname === "/dashboard" && (
                <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg bg-[#2e7d32] flex items-center justify-center md:hidden shrink-0">
                  <Leaf className="w-3.5 h-3.5 text-white" />
                </div>
              )}
              <h1 className="text-xs sm:text-base font-bold text-zinc-900 dark:text-zinc-100 tracking-tight truncate max-w-[100px] sm:max-w-none">
                <span className="sm:hidden">{mobileTitle}</span>
                <span className="hidden sm:inline">{title}</span>
              </h1>
            </div>
          </div>

          {/* Center: System Segmented Pill Switcher [DFT] [Vertikal] */}
          <div className="flex items-center justify-center shrink-0">
            <SystemNavbarSwitcher />
          </div>

          {/* Right: Actions (Dark Mode + Notification Bell always 100% visible, Role Switcher on sm+) */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            {/* Quick Role Switcher (Visible on tablet/desktop, accessible via mobile drawer) */}
            <button
              type="button"
              onClick={toggleRole}
              title={`Klik untuk berganti peran: ${isAdmin ? "Administrator (Akses Penuh)" : "Operator (Hanya Lihat)"}`}
              className={`hidden sm:flex items-center justify-center shrink-0 transition-all cursor-pointer px-2.5 py-1 rounded-full border ${
                isAdmin
                  ? "bg-[#e8f5e9] dark:bg-[#1b2b1a] text-[#2e7d32] dark:text-[#4ade80] border-[#c8e6c9] dark:border-[#2d472c] hover:bg-[#c8e6c9] dark:hover:bg-[#253d24]"
                  : "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700 hover:bg-zinc-200 dark:hover:bg-zinc-700"
              }`}
            >
              {isAdmin ? (
                <ShieldCheck size={15} className="text-[#2e7d32] dark:text-[#4ade80]" />
              ) : (
                <UserCheck size={15} className="text-zinc-500 dark:text-zinc-400" />
              )}
              <span className="text-xs font-bold ml-1.5">
                {isAdmin ? "Administrator" : "Operator / Viewer"}
              </span>
            </button>

            {/* Dark Mode Toggle (Sun / Moon) - Always 100% visible on mobile and desktop */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle tema gelap atau terang"
              title={isDark ? "Beralih ke mode terang" : "Beralih ke mode gelap"}
              className="w-8 h-8 shrink-0 flex items-center justify-center rounded-full hover:bg-[#f0f4ea] dark:hover:bg-[#1f2b1e] text-zinc-600 dark:text-zinc-300 transition-colors cursor-pointer"
            >
              {mounted ? (
                isDark ? (
                  <Sun size={17} className="text-amber-400 hover:text-amber-300 transition-transform hover:rotate-45" />
                ) : (
                  <Moon size={17} className="text-zinc-600 hover:text-zinc-900 transition-transform hover:-rotate-12" />
                )
              ) : (
                <div className="w-4 h-4 rounded-full bg-zinc-200 dark:bg-zinc-700 animate-pulse" />
              )}
            </button>

            {/* Notification Bell with Active Popover - Always 100% visible */}
            <div className="relative shrink-0" ref={bellRef}>
              <button
                type="button"
                onClick={() => setBellOpen(!bellOpen)}
                className={`w-8 h-8 shrink-0 flex items-center justify-center rounded-full relative transition-colors cursor-pointer ${
                  bellOpen
                    ? "bg-[#e8f5e9] dark:bg-[#1b2b1a] text-[#2e7d32] dark:text-[#4ade80]"
                    : "hover:bg-[#f0f4ea] dark:hover:bg-[#1f2b1e] text-zinc-600 dark:text-zinc-300"
                }`}
                aria-label="Notifikasi Sistem"
                title="Pemberitahuan & Alarm Sensor"
              >
                <Bell className="w-4 h-4" />
                {hasUnread && (
                  <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full animate-ping" />
                )}
                {hasUnread && (
                  <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
                )}
              </button>

              {/* Notification Dropdown Menu */}
              {bellOpen && (
                <div className="absolute right-0 mt-2 w-[calc(100vw-24px)] max-w-sm sm:w-96 bg-white dark:bg-[#182117] rounded-2xl shadow-xl border border-[#e5ebd9] dark:border-[#263524] p-4 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="flex items-center justify-between pb-3 border-b border-[#e5ebd9] dark:border-[#263524] mb-3">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-zinc-900 dark:text-zinc-100">
                        Notifikasi & Alarm
                      </span>
                      {hasUnread && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-100 dark:bg-red-950/60 text-red-600 dark:text-red-400">
                          {unreadAlerts.length} Perlu Perhatian
                        </span>
                      )}
                    </div>
                    {hasUnread && (
                      <button
                        type="button"
                        onClick={handleMarkAllRead}
                        className="text-[11px] font-semibold text-[#2e7d32] dark:text-[#4ade80] hover:underline cursor-pointer"
                      >
                        Tandai dibaca
                      </button>
                    )}
                  </div>

                  <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                    {alerts.map((a) => (
                      <div
                        key={a.id}
                        className={`p-3 rounded-xl border text-xs transition-all ${
                          a.type === "warning"
                            ? "bg-amber-50/70 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900/50 text-amber-900 dark:text-amber-200"
                            : "bg-[#f7f9f2] dark:bg-[#131b12] border-[#e5ebd9] dark:border-[#263524] text-zinc-800 dark:text-zinc-200"
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          {a.type === "warning" ? (
                            <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                          ) : (
                            <CheckCircle2 className="w-4 h-4 text-[#2e7d32] dark:text-[#4ade80] shrink-0 mt-0.5" />
                          )}
                          <div className="flex-1">
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-xs">{a.title}</span>
                              <span className="text-[10px] text-zinc-400">{a.time}</span>
                            </div>
                            <p className="text-[11px] text-zinc-600 dark:text-zinc-400 mt-0.5 leading-relaxed">
                              {a.desc}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
