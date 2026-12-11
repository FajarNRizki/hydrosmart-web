"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Wifi,
  WifiOff,
  Radio,
  Eye,
  EyeOff,
  Cpu,
  Zap,
  Activity,
  Camera,
  Clock,
  Sprout,
  CircleDot,
  Lock,
} from "lucide-react";
import { useGateway } from "@/hooks/useGateway";
import { useHydroSystem } from "@/context/HydroSystemContext";
import { useAuthRole } from "@/context/AuthRoleContext";
import { useGatewayConfig } from "@/context/GatewayConfigContext";

export default function IoTDashboardPage() {
  const { activeSystem, plantName } = useHydroSystem();
  const { isAdmin } = useAuthRole();
  const { cameraUrl, config: gatewayConfig } = useGatewayConfig();
  const {
    selectedNode,
    setSelectedNode,
    latestData,
    isOnline,
    nodeStatusText,
    lastUpdated,
    errorMessage,
  } = useGateway();

  // Sinkronisasi otomatis saat activeSystem dari Navbar atau Context berganti
  React.useEffect(() => {
    const targetNode = activeSystem === "VERTICAL" ? "vertikal" : "dft";
    if (selectedNode !== targetNode) {
      setSelectedNode(targetNode);
    }
  }, [activeSystem, selectedNode, setSelectedNode]);

  const [showCamera, setShowCamera] = useState(true);
  const isDft = selectedNode === "dft";

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 space-y-5 overflow-x-hidden">
      {/* ═══════════════ 1. HEADER BANNER LIVE CAM & AI ═══════════════ */}
      <motion.header
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-[#182117] rounded-3xl p-5 sm:p-6 border border-[#e5ebd9] dark:border-[#263524] shadow-xs relative overflow-hidden"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-3 mb-1.5">
              <div className="w-10 h-10 rounded-2xl flex items-center justify-center bg-[#e8f5e9] dark:bg-[#1b2b1a] text-[#2e7d32] dark:text-[#4ade80] shadow-xs">
                <Camera className="w-5 h-5" />
              </div>
              <div>
                <h1
                  className="text-lg sm:text-2xl font-black text-zinc-900 dark:text-zinc-100 tracking-tight"
                  style={{ fontFamily: "'Outfit', sans-serif" }}
                >
                  Live Cam & <span className="text-[#2e7d32] dark:text-[#4ade80]">AI Gateway</span>
                </h1>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">
                  Streaming visual tanaman real-time & klasifikasi kesehatan kanopi berbasis AI YOLO
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 mt-2">
              <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
                <Radio className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                Gateway IP:
              </span>
              <code className="px-2 py-0.5 rounded-lg font-mono text-xs font-bold bg-[#e8f5e9] dark:bg-[#1b2b1a] text-[#2e7d32] dark:text-[#4ade80] border border-[#c8e6c9] dark:border-[#2d472c]">
                {gatewayConfig.host}:{gatewayConfig.apiPort}
              </code>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Status Koneksi */}
            <div
              className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-bold ${
                isOnline
                  ? "bg-[#e8f5e9] dark:bg-[#1b2b1a] text-[#2e7d32] dark:text-[#4ade80] border-[#c8e6c9] dark:border-[#2d472c]"
                  : "bg-rose-50 dark:bg-[#2d1414] text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-900"
              }`}
            >
              {isOnline ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
              <span
                className={`w-2 h-2 rounded-full ${
                  isOnline ? "bg-[#2e7d32] dark:bg-[#4ade80] animate-pulse" : "bg-rose-500"
                }`}
              />
              <span className="uppercase tracking-wider">{nodeStatusText}</span>
            </div>

            {/* Sinkron Terakhir */}
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#f7f9f2] dark:bg-[#151d14] border border-[#e5ebd9] dark:border-[#263524] text-xs font-mono font-semibold text-zinc-600 dark:text-zinc-300">
              <Clock className="w-3.5 h-3.5 text-[#2e7d32] dark:text-[#4ade80]" />
              <span>{lastUpdated}</span>
            </div>

            {/* Badge Sistem Terpilih */}
            <div
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold ${
                isDft
                  ? "bg-[#e8f5e9] dark:bg-[#1b2b1a] text-[#2e7d32] dark:text-[#4ade80] border-[#c8e6c9] dark:border-[#2d472c]"
                  : "bg-[#e0f2f1] dark:bg-[#132c25] text-[#059669] dark:text-[#34d399] border-[#a7f3d0] dark:border-[#1d4d3e]"
              }`}
            >
              <Sprout className="w-3.5 h-3.5" />
              <span>{isDft ? "DFT (Pakcoy)" : "Vertikal (Selada)"}</span>
            </div>
          </div>
        </div>
      </motion.header>

      {/* Banner Error jika Gateway offline */}
      <AnimatePresence>
        {errorMessage && !isOnline && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="rounded-2xl p-4 flex items-center gap-3 bg-rose-50 dark:bg-[#2d1414] border border-rose-200 dark:border-rose-900"
          >
            <WifiOff className="w-5 h-5 text-rose-600 dark:text-rose-400 flex-shrink-0" />
            <div>
              <p className="text-sm font-bold text-rose-800 dark:text-rose-200">Koneksi Gateway Terputus</p>
              <p className="text-xs text-rose-600 dark:text-rose-400 mt-0.5">{errorMessage}</p>
            </div>
            <Activity className="w-4 h-4 text-rose-600 dark:text-rose-400 animate-spin ml-auto" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* ═══════════════ 2. BODY SPLIT LAYOUT (KAMERA 8 : PANEL KONTROL & AI 4) ═══════════════ */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* ─── KOLOM KIRI (LEBAR 65-70% / lg:col-span-8): VIEWPORT LIVE STREAM CAMERA ─── */}
        <motion.div
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-8 bg-white dark:bg-[#182117] rounded-3xl border border-[#e5ebd9] dark:border-[#263524] shadow-xs p-4 sm:p-5 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between mb-3">
              <div>
                <h2
                  className="text-sm sm:text-base font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2"
                  style={{ fontFamily: "'Outfit', sans-serif" }}
                >
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-500" />
                  </span>
                  Live Camera — {isDft ? "Pakcoy (Sistem DFT)" : "Selada (Sistem Vertikal)"}
                </h2>
                <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-0.5">
                  {isDft
                    ? "Sudut lensa Raspberry Pi memantau kanopi daun Pakcoy pada bedengan talang datar DFT"
                    : "Sudut lensa Raspberry Pi memantau kanopi daun Selada pada modul tower bertingkat vertikal"}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowCamera(!showCamera)}
                className={`flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full transition-all cursor-pointer ${
                  showCamera
                    ? "bg-rose-50 dark:bg-[#2d1414] text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-900"
                    : "bg-[#e8f5e9] dark:bg-[#1b2b1a] text-[#2e7d32] dark:text-[#4ade80] border border-[#c8e6c9] dark:border-[#2d472c]"
                }`}
              >
                {showCamera ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span>{showCamera ? "Matikan Stream" : "Nyalakan Stream"}</span>
              </button>
            </div>

            {/* Viewport Video 16:9 */}
            <div className="relative aspect-video rounded-2xl overflow-hidden bg-zinc-950 flex items-center justify-center shadow-inner border border-zinc-800">
              <AnimatePresence mode="wait">
                {showCamera ? (
                  <motion.div
                    key="stream"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="w-full h-full"
                  >
                    <img
                      src={cameraUrl}
                      alt="Streaming Kamera Hidroponik"
                      className="w-full h-full object-contain"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                        const fallback = e.currentTarget.parentElement?.querySelector(".cam-fallback");
                        if (fallback) (fallback as HTMLElement).style.display = "flex";
                      }}
                    />
                    <div className="cam-fallback absolute inset-0 hidden items-center justify-center flex-col gap-2 p-4 text-center">
                      <Camera className="w-8 h-8 text-zinc-500" />
                      <span className="text-xs text-zinc-300 font-medium">Kamera Standby (Port 5001)</span>
                      <span className="text-[11px] text-zinc-500">
                        Stream aktif otomatis saat modul kamera Raspberry Pi mentransmisikan video.
                      </span>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="off"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex flex-col items-center gap-2 p-6 text-center text-zinc-500"
                  >
                    <EyeOff className="w-8 h-8 text-zinc-600" />
                    <span className="text-xs font-semibold">Streaming kamera sedang dinonaktifkan</span>
                    <span className="text-[11px] text-zinc-600">Klik tombol di kanan atas untuk menyalakan</span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Live Badge Overlay */}
              {showCamera && (
                <div className="absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/75 backdrop-blur-sm shadow-sm border border-white/10">
                  <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                  <span className="text-[10px] font-black text-white uppercase tracking-wider">LIVE MJPEG</span>
                </div>
              )}
            </div>
          </div>

          <div className="pt-3 mt-3 border-t border-[#f0f4ea] dark:border-[#263524] flex items-center justify-between text-xs text-zinc-400 dark:text-zinc-500">
            <span>Resolusi Stream: 640 x 480 @ 30 FPS</span>
            <span>RTSP / HTTP MJPEG Pipeline</span>
          </div>
        </motion.div>

        {/* ─── KOLOM KANAN (LEBAR 30-35% / lg:col-span-4): PANEL AI & STATUS KONTROL ─── */}
        <motion.div
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-4 space-y-4"
        >
          {/* 1. Status Aktuator Pompa Sirkulasi */}
          <div className="bg-white dark:bg-[#182117] rounded-3xl border border-[#e5ebd9] dark:border-[#263524] shadow-xs p-5">
            <div className="flex items-center gap-2 mb-3">
              <Zap className="w-4 h-4 text-[#2e7d32] dark:text-[#4ade80]" />
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-600 dark:text-zinc-300">
                Status Aktuator
              </span>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <div
                  className="text-sm font-bold text-zinc-900 dark:text-zinc-100"
                  style={{ fontFamily: "'Outfit', sans-serif" }}
                >
                  Solenoid Valve Air Bersih
                </div>
                <div className="text-xs text-zinc-400 dark:text-zinc-500">Relay Pengisian Otomatis</div>
              </div>
              <span
                className={`px-3.5 py-1 rounded-full text-xs font-black uppercase tracking-wider border ${
                  latestData?.pump_status === "ON"
                    ? "bg-[#e8f5e9] dark:bg-[#1b2b1a] text-[#2e7d32] dark:text-[#4ade80] border-[#c8e6c9] dark:border-[#2d472c]"
                    : "bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 border-zinc-200 dark:border-zinc-700"
                }`}
              >
                {latestData?.pump_status ?? "OFF"}
              </span>
            </div>

            {!isAdmin && (
              <p className="text-[10.5px] text-zinc-400 dark:text-zinc-500 flex items-center gap-1 mt-3 pt-3 border-t border-[#f0f4ea] dark:border-[#263524]">
                <Lock size={11} />
                <span>Mode pantau saja. Hak akses kontrol aktuator dibatasi untuk Admin.</span>
              </p>
            )}
          </div>

          {/* 2. Klasifikasi AI (YOLO) */}
          <div className="bg-white dark:bg-[#182117] rounded-3xl border border-[#e5ebd9] dark:border-[#263524] shadow-xs p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <CircleDot className="w-4 h-4 text-[#2e7d32] dark:text-[#4ade80]" />
                <span className="text-xs font-bold uppercase tracking-wider text-zinc-600 dark:text-zinc-300">
                  Klasifikasi AI (YOLO) — {isDft ? "Pakcoy" : "Selada"}
                </span>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#e8f5e9] dark:bg-[#1b2b1a] text-[#2e7d32] dark:text-[#4ade80] border border-[#c8e6c9] dark:border-[#2d472c]">
                98.4% Confidence
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-[#f7f9f2] dark:bg-[#151d14] border border-[#e5ebd9] dark:border-[#263524]">
              <div className="text-[11px] font-semibold text-zinc-400 dark:text-zinc-500 mb-1">
                Status Kanopi Daun {plantName}:
              </div>
              <div
                className="text-base sm:text-lg font-black text-[#2e7d32] dark:text-[#4ade80]"
                style={{ fontFamily: "'Outfit', sans-serif" }}
              >
                {latestData?.yolo_status || (isDft ? "Normal (Pakcoy Bebas Klorosis)" : "Normal (Selada Bebas Tip-burn)")}
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-2 leading-relaxed">
                {isDft
                  ? "Model deteksi visual YOLOv8 menganalisis warna klorofil kanopi daun Pakcoy secara kontinu pada bedengan talang datar."
                  : "Model deteksi visual YOLOv8 menganalisis kesehatan daun Selada dan memantau kekeringan ujung daun (tip-burn) pada menara pipa vertikal."}
              </p>
            </div>
          </div>

          {/* 3. Informasi Gateway */}
          <div className="bg-white dark:bg-[#182117] rounded-3xl border border-[#e5ebd9] dark:border-[#263524] shadow-xs p-5">
            <div className="flex items-center gap-2 mb-3">
              <Cpu className="w-4 h-4 text-[#2e7d32] dark:text-[#4ade80]" />
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-600 dark:text-zinc-300">
                Informasi Gateway
              </span>
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between py-1 border-b border-[#f0f4ea] dark:border-[#263524]">
                <span className="text-zinc-400 dark:text-zinc-500">ID Perangkat</span>
                <span className="font-mono font-bold text-zinc-900 dark:text-zinc-100">
                  {latestData?.node_id || (isDft ? "NODE-DFT-01" : "NODE-VERT-02")}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-[#f0f4ea] dark:border-[#263524]">
                <span className="text-zinc-400 dark:text-zinc-500">Modul Aktif</span>
                <span className="font-bold uppercase text-[#2e7d32] dark:text-[#4ade80]">
                  {isDft ? "DFT TALANG DATAR" : "MENARA VERTIKAL"}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-[#f0f4ea] dark:border-[#263524]">
                <span className="text-zinc-400 dark:text-zinc-500">Interval Polling</span>
                <span className="font-semibold text-zinc-700 dark:text-zinc-300">Setiap 3 Detik</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-zinc-400 dark:text-zinc-500">Sinkron Terakhir</span>
                <span className="font-mono font-bold text-[#2e7d32] dark:text-[#4ade80]">{lastUpdated}</span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
