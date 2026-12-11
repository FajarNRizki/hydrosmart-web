"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import {
  Camera,
  Edit2,
  Key,
  LogOut,
  ChevronRight,
  Cpu,
  Save,
  X,
  CheckCircle,
  Waves,
  Rocket,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { useAuthRole } from "@/context/AuthRoleContext";
import { useHydroSystem } from "@/context/HydroSystemContext";
import { useGatewayConfig } from "@/context/GatewayConfigContext";
import GatewayConfigCard from "@/components/profile/GatewayConfigCard";

export default function ProfilePage() {
  const router = useRouter();
  const { isAdmin, user: authUser, toggleRole } = useAuthRole();
  const { systemDetail } = useHydroSystem();
  const { config } = useGatewayConfig();

  const [user, setUser] = useState({
    name: "fajarntn56",
    email: "fajarntn56@gmail.com",
  });
  const [editMode, setEditMode] = useState(false);
  const [showPassModal, setShowPassModal] = useState(false);
  const [name, setName] = useState("fajarntn56");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const stored = localStorage.getItem("hydrosmart_user");
        if (stored) {
          const parsed = JSON.parse(stored);
          setUser(parsed);
          setName(parsed.name || "fajarntn56");
        } else if (authUser?.name) {
          setUser({ name: authUser.name, email: authUser.email || "fajarntn56@gmail.com" });
          setName(authUser.name);
        }
      } catch {
        // ignore
      }
    }
  }, [authUser]);

  const handleSave = () => {
    const updated = { ...user, name };
    localStorage.setItem("hydrosmart_user", JSON.stringify(updated));
    setUser(updated);
    setEditMode(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleLogout = () => {
    localStorage.removeItem("hydrosmart_user");
    router.replace("/login");
  };

  const avatar = name
    ? name
        .split(" ")
        .map((n: string) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "F";

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 space-y-6 overflow-x-hidden">
      {/* ─── 1. HEADER BANNER LANDSCAPE ─── */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-[#182117] rounded-3xl border border-[#e5ebd9] dark:border-[#263524] shadow-xs p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <h1
            className="text-xl sm:text-2xl font-black text-zinc-900 dark:text-zinc-100 tracking-tight"
            style={{ fontFamily: "'Outfit',sans-serif" }}
          >
            Profil & Pengaturan Akun
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-0.5 font-medium">
            Kelola data identitas pengguna, hak akses kendali, serta status perangkat terhubung
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <span
            className={`px-3 py-1 rounded-full text-xs font-bold border flex items-center gap-1.5 ${
              isAdmin
                ? "bg-[#e8f5e9] dark:bg-[#1b2b1a] text-[#2e7d32] dark:text-[#4ade80] border-[#c8e6c9] dark:border-[#2d472c]"
                : "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-700"
            }`}
          >
            {isAdmin ? <ShieldCheck size={14} /> : <UserCheck size={14} />}
            <span>{isAdmin ? "Hak Akses: Administrator" : "Hak Akses: Operator"}</span>
          </span>
        </div>
      </motion.div>

      {saved && (
        <motion.div
          className="p-3.5 rounded-2xl text-xs font-bold text-center bg-[#e8f5e9] dark:bg-[#1b2b1a] text-[#2e7d32] dark:text-[#4ade80] border border-[#c8e6c9] dark:border-[#2d472c] flex items-center justify-center gap-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <CheckCircle className="w-4 h-4 text-[#2e7d32] dark:text-[#4ade80]" />
          <span>Profil akun berhasil diperbarui!</span>
        </motion.div>
      )}

      {/* ─── 2. LAPTOP LANDSCAPE GRID (KIRI 4 : KANAN 8) ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6">
        {/* ─── KOLOM KIRI (35-40% / lg:col-span-5 xl:col-span-4): KARTU AKUN & AKSI CEPAT ─── */}
        <div className="lg:col-span-5 xl:col-span-4 space-y-5">
          {/* Avatar & Identitas Card */}
          <motion.div
            className="bg-white dark:bg-[#182117] rounded-3xl border border-[#e5ebd9] dark:border-[#263524] shadow-xs p-6 flex flex-col items-center text-center"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="relative mb-4">
              <div
                className="w-24 h-24 rounded-3xl flex items-center justify-center text-3xl font-black text-white shadow-md bg-gradient-to-br from-[#2e7d32] to-[#15803d]"
                style={{ fontFamily: "'Outfit',sans-serif" }}
              >
                {avatar}
              </div>
              <button
                type="button"
                className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full flex items-center justify-center border-2 border-white dark:border-[#182117] shadow-xs bg-[#2e7d32] text-white cursor-pointer hover:bg-[#256628]"
                title="Ganti foto profil"
              >
                <Camera className="w-3.5 h-3.5" />
              </button>
            </div>

            {editMode ? (
              <div className="w-full space-y-3 pt-2 text-left">
                <div>
                  <label className="block text-xs font-semibold mb-1 text-zinc-600 dark:text-zinc-400">
                    Nama Pengguna
                  </label>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#e5ebd9] dark:border-[#263524] bg-[#f7f9f2] dark:bg-[#151d14] text-zinc-900 dark:text-zinc-100 font-bold text-sm focus:outline-none focus:border-[#2e7d32]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1 text-zinc-600 dark:text-zinc-400">
                    Alamat Email
                  </label>
                  <input
                    value={user.email}
                    disabled
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#e5ebd9] dark:border-[#263524] bg-zinc-100 dark:bg-zinc-800 text-zinc-400 text-sm cursor-not-allowed"
                  />
                </div>
                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditMode(false)}
                    className="flex-1 py-2.5 rounded-xl text-xs font-bold border border-[#e5ebd9] dark:border-[#263524] text-zinc-600 dark:text-zinc-300 hover:bg-[#f0f4ea] dark:hover:bg-[#1f2b1e] cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={handleSave}
                    className="flex-1 py-2.5 rounded-xl text-xs font-bold text-white bg-[#2e7d32] hover:bg-[#256628] flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    <Save className="w-3.5 h-3.5" /> Simpan
                  </button>
                </div>
              </div>
            ) : (
              <div className="w-full space-y-1">
                <h2
                  className="font-black text-xl text-zinc-900 dark:text-zinc-100"
                  style={{ fontFamily: "'Outfit',sans-serif" }}
                >
                  {name}
                </h2>
                <p className="text-xs text-zinc-400 dark:text-zinc-500 font-mono pb-3">{user.email}</p>

                <div className="pt-2 border-t border-[#f0f4ea] dark:border-[#263524] flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => setEditMode(true)}
                    className="w-full py-2.5 rounded-2xl text-xs font-bold bg-[#e8f5e9] dark:bg-[#1b2b1a] text-[#2e7d32] dark:text-[#4ade80] border border-[#c8e6c9] dark:border-[#2d472c] hover:bg-[#c8e6c9] dark:hover:bg-[#253d24] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Edit2 className="w-3.5 h-3.5" /> Edit Profil Akun
                  </button>

                  <button
                    type="button"
                    onClick={toggleRole}
                    className="w-full py-2 rounded-2xl text-xs font-bold border border-[#e5ebd9] dark:border-[#263524] text-zinc-600 dark:text-zinc-300 hover:bg-[#f0f4ea] dark:hover:bg-[#1f2b1e] transition-colors cursor-pointer"
                  >
                    Ganti Mode Hak Akses ({isAdmin ? "Admin" : "Operator"})
                  </button>
                </div>
              </div>
            )}
          </motion.div>

          {/* Quick Action Links */}
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => setShowPassModal(true)}
              className="w-full p-4 rounded-2xl bg-white dark:bg-[#182117] border border-[#e5ebd9] dark:border-[#263524] shadow-xs flex items-center gap-3 text-left hover:bg-[#f0f4ea] dark:hover:bg-[#1f2b1e] transition-colors cursor-pointer"
            >
              <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-purple-50 dark:bg-purple-950 text-purple-600 dark:text-purple-400">
                <Key className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <p className="font-bold text-sm text-zinc-900 dark:text-zinc-100">Ubah Password</p>
                <p className="text-[11px] text-zinc-400 dark:text-zinc-500">Perbarui kata sandi akun login Anda</p>
              </div>
              <ChevronRight className="w-4 h-4 text-zinc-300 dark:text-zinc-600" />
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="w-full p-4 rounded-2xl bg-white dark:bg-[#182117] border border-rose-200 dark:border-rose-900/60 shadow-xs flex items-center gap-3 text-left hover:bg-rose-50 dark:hover:bg-[#2d1414] transition-colors cursor-pointer"
            >
              <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-rose-50 dark:bg-rose-950 text-rose-600 dark:text-rose-400">
                <LogOut className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <p className="font-bold text-sm text-rose-600 dark:text-rose-400">Keluar dari Akun</p>
                <p className="text-[11px] text-rose-400/80">Akhiri sesi aktif di browser ini</p>
              </div>
            </button>
          </div>
        </div>

        {/* ─── KOLOM KANAN (60-65% / lg:col-span-7 xl:col-span-8): INFORMASI SPESIFIKASI & PERANGKAT ─── */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-5">
          {/* 1. Panel Konfigurasi IP Gateway Dinamis */}
          <GatewayConfigCard />

          <h2
            className="text-sm font-bold text-zinc-900 dark:text-zinc-100 px-1 pt-2"
            style={{ fontFamily: "'Outfit',sans-serif" }}
          >
            Spesifikasi Sistem & Status Operasional
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Card 1: Perangkat Terhubung */}
            <motion.div
              className="bg-white dark:bg-[#182117] rounded-3xl border border-[#e5ebd9] dark:border-[#263524] shadow-xs p-5 space-y-3"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl flex items-center justify-center bg-[#e8f5e9] dark:bg-[#1b2b1a] text-[#2e7d32] dark:text-[#4ade80]">
                  <Cpu className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-zinc-900 dark:text-zinc-100">Perangkat & Gateway</h3>
                  <span className="text-[11px] text-zinc-400 dark:text-zinc-500 font-medium">Node Terdaftar</span>
                </div>
              </div>
              <div className="space-y-1.5 text-xs pt-1 border-t border-[#f0f4ea] dark:border-[#263524]">
                <div className="flex justify-between py-1">
                  <span className="text-zinc-400 dark:text-zinc-500">Gateway IoT:</span>
                  <span className="font-mono font-bold text-zinc-800 dark:text-zinc-200">Raspberry Pi 3</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-zinc-400 dark:text-zinc-500">IP Gateway:</span>
                  <span className="font-mono font-semibold text-[#2e7d32] dark:text-[#4ade80]">{config.host}:{config.apiPort}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-zinc-400 dark:text-zinc-500">Kamera Stream:</span>
                  <span className="font-mono font-semibold text-zinc-700 dark:text-zinc-300">Port {config.cameraPort} MJPEG</span>
                </div>
              </div>
            </motion.div>

            {/* Card 2: Mode Sistem Aktif */}
            <motion.div
              className="bg-white dark:bg-[#182117] rounded-3xl border border-[#e5ebd9] dark:border-[#263524] shadow-xs p-5 space-y-3"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl flex items-center justify-center bg-[#e0f2fe] dark:bg-[#12283a] text-[#0284c7] dark:text-[#38bdf8]">
                  <Waves className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-zinc-900 dark:text-zinc-100">Modul Instalasi</h3>
                  <span className="text-[11px] text-zinc-400 dark:text-zinc-500 font-medium">Sistem Hidroponik</span>
                </div>
              </div>
              <div className="space-y-1.5 text-xs pt-1 border-t border-[#f0f4ea] dark:border-[#263524]">
                <div className="flex justify-between py-1">
                  <span className="text-zinc-400 dark:text-zinc-500">Sistem Aktif:</span>
                  <span className="font-bold text-[#0284c7] dark:text-[#38bdf8]">{systemDetail.fullName}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-zinc-400 dark:text-zinc-500">Komoditas:</span>
                  <span className="font-semibold text-zinc-800 dark:text-zinc-200">{systemDetail.cropTitle}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-zinc-400 dark:text-zinc-500">Target TDS:</span>
                  <span className="font-mono font-semibold text-zinc-700 dark:text-zinc-300">{systemDetail.thresholds.tds.label}</span>
                </div>
              </div>
            </motion.div>

            {/* Card 3: Keamanan & Role */}
            <motion.div
              className="bg-white dark:bg-[#182117] rounded-3xl border border-[#e5ebd9] dark:border-[#263524] shadow-xs p-5 space-y-3"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl flex items-center justify-center bg-[#fef3c7] dark:bg-[#2d2210] text-[#d97706] dark:text-[#fbbf24]">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-zinc-900 dark:text-zinc-100">Hak Akses & Relay</h3>
                  <span className="text-[11px] text-zinc-400 dark:text-zinc-500 font-medium">Keamanan Sistem</span>
                </div>
              </div>
              <div className="space-y-1.5 text-xs pt-1 border-t border-[#f0f4ea] dark:border-[#263524]">
                <div className="flex justify-between py-1">
                  <span className="text-zinc-400 dark:text-zinc-500">Tingkat Akses:</span>
                  <span className="font-bold text-zinc-800 dark:text-zinc-200">{isAdmin ? "Administrator Penuh" : "Viewer / Operator"}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-zinc-400 dark:text-zinc-500">Kontrol Aktuator:</span>
                  <span className="font-semibold text-[#2e7d32] dark:text-[#4ade80]">{isAdmin ? "Diizinkan (Aktif)" : "Dibatasi (Read-only)"}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-zinc-400 dark:text-zinc-500">Enkripsi Sesi:</span>
                  <span className="font-mono font-semibold text-zinc-700 dark:text-zinc-300">Client LocalStorage</span>
                </div>
              </div>
            </motion.div>

            {/* Card 4: Versi Aplikasi & Framework */}
            <motion.div
              className="bg-white dark:bg-[#182117] rounded-3xl border border-[#e5ebd9] dark:border-[#263524] shadow-xs p-5 space-y-3"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl flex items-center justify-center bg-purple-50 dark:bg-purple-950 text-purple-600 dark:text-purple-400">
                  <Rocket className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-zinc-900 dark:text-zinc-100">Aplikasi & Platform</h3>
                  <span className="text-[11px] text-zinc-400 dark:text-zinc-500 font-medium">Build Info</span>
                </div>
              </div>
              <div className="space-y-1.5 text-xs pt-1 border-t border-[#f0f4ea] dark:border-[#263524]">
                <div className="flex justify-between py-1">
                  <span className="text-zinc-400 dark:text-zinc-500">Versi UI:</span>
                  <span className="font-bold text-zinc-800 dark:text-zinc-200">HydroSmart v2.0</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-zinc-400 dark:text-zinc-500">Frontend Engine:</span>
                  <span className="font-semibold text-zinc-700 dark:text-zinc-300">Next.js 16 + Tailwind v4</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-zinc-400 dark:text-zinc-500">Model Deteksi AI:</span>
                  <span className="font-semibold text-[#2e7d32] dark:text-[#4ade80]">YOLOv8 Edge Inferred</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Change Password Modal */}
      {showPassModal && (
        <>
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs" onClick={() => setShowPassModal(false)} />
          <motion.div
            className="fixed inset-x-4 top-1/2 -translate-y-1/2 z-50 bg-white dark:bg-[#182117] border border-[#e5ebd9] dark:border-[#263524] rounded-3xl p-6 max-w-sm mx-auto shadow-2xl"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-base text-zinc-900 dark:text-zinc-100">Ubah Password</h3>
              <button
                type="button"
                onClick={() => setShowPassModal(false)}
                className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 mb-5">
              {["Password Lama", "Password Baru", "Konfirmasi Password"].map((label) => (
                <div key={label}>
                  <label className="block text-xs font-semibold mb-1 text-zinc-600 dark:text-zinc-400">
                    {label}
                  </label>
                  <input
                    type="password"
                    placeholder="••••••••"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#e5ebd9] dark:border-[#263524] bg-[#f7f9f2] dark:bg-[#151d14] text-zinc-900 dark:text-zinc-100 text-xs focus:outline-none focus:border-[#2e7d32]"
                  />
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setShowPassModal(false)}
              className="w-full py-2.5 rounded-xl text-xs font-bold text-white bg-[#2e7d32] hover:bg-[#256628] cursor-pointer shadow-xs"
            >
              Simpan Perubahan
            </button>
          </motion.div>
        </>
      )}
    </div>
  );
}
