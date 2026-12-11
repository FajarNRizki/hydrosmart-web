"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Radio,
  Wifi,
  WifiOff,
  Activity,
  Check,
  RotateCcw,
  ShieldAlert,
  Server,
  Camera,
  Laptop,
  Smartphone,
  Globe,
} from "lucide-react";
import { useGatewayConfig, DEFAULT_GATEWAY_CONFIG } from "@/context/GatewayConfigContext";

const PRESETS = [
  {
    name: "WiFi Lab / Default",
    host: "10.181.245.127",
    apiPort: "5000",
    camPort: "5001",
    Icon: Server,
    desc: "Jaringan Lab IoT PBL",
  },
  {
    name: "Hotspot Laptop",
    host: "192.168.137.1",
    apiPort: "5000",
    camPort: "5001",
    Icon: Laptop,
    desc: "Windows Mobile Hotspot",
  },
  {
    name: "Hotspot Ponsel",
    host: "192.168.43.1",
    apiPort: "5000",
    camPort: "5001",
    Icon: Smartphone,
    desc: "Tethering Android / iOS",
  },
  {
    name: "Localhost / Dev",
    host: "127.0.0.1",
    apiPort: "5000",
    camPort: "5001",
    Icon: Globe,
    desc: "Simulasi PC Lokal",
  },
];

export default function GatewayConfigCard() {
  const {
    config,
    updateConfig,
    resetToDefault,
    testConnection,
    isTesting,
    connectionStatus,
    pingLatency,
    lastTestedAt,
  } = useGatewayConfig();

  const [formHost, setFormHost] = useState(config.host);
  const [formApiPort, setFormApiPort] = useState(config.apiPort);
  const [formCamPort, setFormCamPort] = useState(config.cameraPort);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [testResult, setTestResult] = useState<{
    status: "idle" | "success" | "error";
    message: string;
    latencyMs?: number;
  }>({ status: "idle", message: "" });

  // Sync internal state if context updates
  React.useEffect(() => {
    setFormHost(config.host);
    setFormApiPort(config.apiPort);
    setFormCamPort(config.cameraPort);
  }, [config]);

  const handleApplyPreset = (preset: typeof PRESETS[0]) => {
    setFormHost(preset.host);
    setFormApiPort(preset.apiPort);
    setFormCamPort(preset.camPort);
  };

  const handleSave = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    updateConfig({
      host: formHost,
      apiPort: formApiPort,
      cameraPort: formCamPort,
    });
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handlePing = async () => {
    setTestResult({ status: "idle", message: "Mengirim sinyal ping ke gateway via relative path..." });
    const res = await testConnection();
    if (res.success) {
      setTestResult({
        status: "success",
        message: res.message,
        latencyMs: res.latencyMs,
      });
    } else {
      setTestResult({
        status: "error",
        message: res.message,
        latencyMs: res.latencyMs,
      });
    }
  };

  const handleReset = () => {
    resetToDefault();
    setFormHost(DEFAULT_GATEWAY_CONFIG.host);
    setFormApiPort(DEFAULT_GATEWAY_CONFIG.apiPort);
    setFormCamPort(DEFAULT_GATEWAY_CONFIG.cameraPort);
    setTestResult({ status: "idle", message: "Konfigurasi dikembalikan ke default" });
    setTimeout(() => setTestResult({ status: "idle", message: "" }), 3000);
  };

  const isFormDirty =
    formHost !== config.host || formApiPort !== config.apiPort || formCamPort !== config.cameraPort;

  return (
    <div className="bg-white dark:bg-[#182117] rounded-3xl border border-[#e5ebd9] dark:border-[#263524] shadow-xs p-5 sm:p-6 space-y-5">
      {/* ─── Header ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#f0f4ea] dark:border-[#263524]">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl flex items-center justify-center bg-[#e8f5e9] dark:bg-[#1b2b1a] text-[#2e7d32] dark:text-[#4ade80] shadow-2xs">
            <Radio className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3
                className="text-base sm:text-lg font-bold text-zinc-900 dark:text-zinc-100"
                style={{ fontFamily: "'Outfit',sans-serif" }}
              >
                Konfigurasi Jaringan & IP Gateway IoT
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#e8f5e9] dark:bg-[#1b2b1a] text-[#2e7d32] dark:text-[#4ade80] border border-[#c8e6c9] dark:border-[#2d472c]">
                Fleksibel WiFi / Hotspot
              </span>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Ubah alamat IP Raspberry Pi 3 secara dinamis saat berpindah jaringan tanpa mengubah kode
            </p>
          </div>
        </div>

        {/* Status Indikator Terkini */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div
            className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-bold ${
              connectionStatus === "online"
                ? "bg-[#e8f5e9] dark:bg-[#1b2b1a] text-[#2e7d32] dark:text-[#4ade80] border-[#c8e6c9] dark:border-[#2d472c]"
                : connectionStatus === "offline"
                ? "bg-rose-50 dark:bg-[#2d1414] text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-900"
                : "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700"
            }`}
          >
            {connectionStatus === "online" ? (
              <>
                <Wifi className="w-3.5 h-3.5" />
                <span className="w-2 h-2 rounded-full bg-[#2e7d32] dark:bg-[#4ade80] animate-pulse" />
                <span>Terhubung ({pingLatency ? `${pingLatency}ms` : "OK"})</span>
              </>
            ) : connectionStatus === "offline" ? (
              <>
                <WifiOff className="w-3.5 h-3.5" />
                <span className="w-2 h-2 rounded-full bg-rose-500" />
                <span>Gateway Offline</span>
              </>
            ) : (
              <>
                <Activity className="w-3.5 h-3.5 text-zinc-400" />
                <span>Belum Diuji</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* ─── Preset Cepat ─── */}
      <div>
        <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-2 block">
          Preset Jaringan Cepat:
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {PRESETS.map((preset) => {
            const isSelected = formHost === preset.host && formApiPort === preset.apiPort;
            const { Icon } = preset;
            return (
              <button
                key={preset.name}
                type="button"
                onClick={() => handleApplyPreset(preset)}
                className={`p-2.5 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? "bg-[#e8f5e9] dark:bg-[#1b2b1a] border-[#2e7d32] dark:border-[#4ade80] shadow-xs"
                    : "bg-[#f7f9f2] dark:bg-[#131b12] border-[#e5ebd9] dark:border-[#263524] hover:bg-zinc-100 dark:hover:bg-[#1d271b]"
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <Icon
                    className={`w-4 h-4 ${
                      isSelected
                        ? "text-[#2e7d32] dark:text-[#4ade80]"
                        : "text-zinc-500 dark:text-zinc-400"
                    }`}
                  />
                  {isSelected && (
                    <span className="w-2 h-2 rounded-full bg-[#2e7d32] dark:bg-[#4ade80]" />
                  )}
                </div>
                <div className="font-bold text-xs text-zinc-900 dark:text-zinc-100">{preset.name}</div>
                <div className="text-[10px] font-mono text-zinc-500 dark:text-zinc-400 truncate">
                  {preset.host}:{preset.apiPort}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ─── Form Input IP & Port ─── */}
      <form onSubmit={handleSave} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          {/* Host IP */}
          <div className="sm:col-span-6">
            <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
              Host / Alamat IP Raspberry Pi:
            </label>
            <div className="relative">
              <input
                type="text"
                value={formHost}
                onChange={(e) => setFormHost(e.target.value)}
                placeholder="Contoh: 10.181.245.127 atau 192.168.137.1"
                className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#121911] text-xs font-mono font-semibold text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-[#2e7d32] dark:focus:ring-[#4ade80]"
                required
              />
            </div>
            <p className="text-[10.5px] text-zinc-400 dark:text-zinc-500 mt-1">
              IP Raspberry Pi pada jaringan WiFi atau hotspot aktif saat ini.
            </p>
          </div>

          {/* Port REST API */}
          <div className="sm:col-span-3">
            <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
              Port REST API Flask:
            </label>
            <input
              type="text"
              value={formApiPort}
              onChange={(e) => setFormApiPort(e.target.value)}
              placeholder="5000"
              className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#121911] text-xs font-mono font-semibold text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-[#2e7d32] dark:focus:ring-[#4ade80]"
              required
            />
            <p className="text-[10.5px] text-zinc-400 dark:text-zinc-500 mt-1">Default Flask: 5000</p>
          </div>

          {/* Port Kamera MJPEG */}
          <div className="sm:col-span-3">
            <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
              Port Video Streaming:
            </label>
            <input
              type="text"
              value={formCamPort}
              onChange={(e) => setFormCamPort(e.target.value)}
              placeholder="5001"
              className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#121911] text-xs font-mono font-semibold text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-[#2e7d32] dark:focus:ring-[#4ade80]"
              required
            />
            <p className="text-[10.5px] text-zinc-400 dark:text-zinc-500 mt-1">Default Kamera: 5001</p>
          </div>
        </div>

        {/* ─── Kotak Live Endpoint ─── */}
        <div className="p-3.5 rounded-2xl bg-[#f7f9f2] dark:bg-[#131b12] border border-[#e5ebd9] dark:border-[#263524] space-y-1.5 text-xs font-mono">
          <div className="flex items-center justify-between text-zinc-600 dark:text-zinc-300">
            <span className="flex items-center gap-1.5 font-bold">
              <Server className="w-3.5 h-3.5 text-[#2e7d32] dark:text-[#4ade80]" />
              API Gateway Aktif:
            </span>
            <span className="text-[#2e7d32] dark:text-[#4ade80] font-bold">
              http://{formHost.trim() || "10.181.245.127"}:{formApiPort.trim() || "5000"}
            </span>
          </div>
          <div className="flex items-center justify-between text-zinc-600 dark:text-zinc-300">
            <span className="flex items-center gap-1.5 font-bold">
              <Camera className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              Stream Kamera Aktif:
            </span>
            <span className="text-blue-600 dark:text-blue-400 font-bold truncate max-w-[200px] sm:max-w-none">
              http://{formHost.trim() || "10.181.245.127"}:{formCamPort.trim() || "5001"}/video_feed
            </span>
          </div>
        </div>

        {/* ─── Feedback Hasil Uji Ping ─── */}
        <AnimatePresence>
          {testResult.status !== "idle" && (
            <motion.div
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              className={`p-3 rounded-2xl border text-xs font-medium flex items-center justify-between ${
                testResult.status === "success"
                  ? "bg-[#e8f5e9] dark:bg-[#1b2b1a] text-[#2e7d32] dark:text-[#4ade80] border-[#c8e6c9] dark:border-[#2d472c]"
                  : "bg-rose-50 dark:bg-[#2d1414] text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-900"
              }`}
            >
              <div className="flex items-center gap-2">
                {testResult.status === "success" ? (
                  <Check className="w-4 h-4 shrink-0" />
                ) : (
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                )}
                <span>{testResult.message}</span>
              </div>
              {lastTestedAt && (
                <span className="text-[10px] opacity-75 font-mono">{lastTestedAt}</span>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* ─── Tombol Aksi ─── */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2">
          <div className="flex items-center gap-2">
            {/* Tombol Uji Koneksi */}
            <button
              type="button"
              onClick={handlePing}
              disabled={isTesting}
              className="px-4 py-2 rounded-xl text-xs font-bold text-zinc-700 dark:text-zinc-200 bg-[#f0f4ea] dark:bg-[#202d1f] hover:bg-[#e4ebd8] dark:hover:bg-[#263725] border border-[#d2dec3] dark:border-[#2f422e] transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Activity className={`w-3.5 h-3.5 ${isTesting ? "animate-spin text-[#2e7d32]" : ""}`} />
              <span>{isTesting ? "Menguji..." : "Uji Koneksi (Ping)"}</span>
            </button>

            {/* Tombol Reset Default */}
            <button
              type="button"
              onClick={handleReset}
              className="px-3 py-2 rounded-xl text-xs font-semibold text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 transition-colors flex items-center gap-1 cursor-pointer"
              title="Kembalikan ke IP Default 10.181.245.127"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Reset Default</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            {saveSuccess && (
              <span className="text-xs font-bold text-[#2e7d32] dark:text-[#4ade80] flex items-center gap-1 animate-in fade-in">
                <Check className="w-3.5 h-3.5" />
                <span>Pengaturan Tersimpan</span>
              </span>
            )}

            <button
              type="submit"
              className={`px-5 py-2 rounded-xl text-xs font-bold text-white transition-all flex items-center gap-1.5 cursor-pointer shadow-xs active:scale-95 ${
                isFormDirty
                  ? "bg-[#2e7d32] hover:bg-[#256628]"
                  : "bg-[#2e7d32] hover:bg-[#256628]"
              }`}
            >
              <Check className="w-3.5 h-3.5" />
              <span>Terapkan Pengaturan</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

