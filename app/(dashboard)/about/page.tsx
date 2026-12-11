"use client";

import { motion } from "framer-motion";
import {
  Globe,
  Share2,
  Mail,
  Eye,
  Brain,
  FlaskConical,
  Droplets,
  Radio,
  Layers,
  BarChart2,
  Flame,
  BookOpen,
  Target,
  Cpu,
  Code2,
  Users,
  Check,
  Waves,
  ShieldCheck,
  SlidersHorizontal,
  ArrowRight,
  Network,
  Server,
} from "lucide-react";

const TEAM = [
  {
    name: "M Tata Adithya Alfath",
    role: "Perancang Sistem YOLO",
    desc: "Merancang arsitektur AI computer vision YOLOv8, melatih dataset kanopi daun, dan mengintegrasikan model deteksi klorosis & tip-burn.",
    initials: "TA",
    badge: "AI & Computer Vision",
    color: "#2e7d32",
  },
  {
    name: "Fajar Nur Rizki",
    role: "Perancang Gateway, Topologi & Web UI",
    desc: "Merancang arsitektur topologi sistem IoT, komunikasi protokol gateway Raspberry Pi, serta membangun antarmuka Web UI responsif.",
    initials: "FR",
    badge: "Gateway & Frontend UI",
    color: "#0284c7",
  },
  {
    name: "Gilbert B.A Pakpahan",
    role: "Perancang Kontrol, Fuzzy & Pemrogram Sensor",
    desc: "Merancang sistem kendali aktuator relay, otomasi dosing berbasis Fuzzy logic, serta mengkalibrasi pembacaan probe sensor fisik.",
    initials: "GP",
    badge: "Embedded & Control System",
    color: "#d97706",
  },
];

const TECH_STACK = [
  { label: "Raspberry Pi 3", Icon: Cpu, desc: "Edge Computing & Sensor Gateway" },
  { label: "YOLOv8 Vision", Icon: Eye, desc: "Deteksi Kesehatan Kanopi Daun" },
  { label: "Fuzzy Logic", Icon: Brain, desc: "Algoritma Otomasi Dosis Nutrisi" },
  { label: "Probe pH Analog", Icon: FlaskConical, desc: "Monitoring Keasaman Air (±0.1 pH)" },
  { label: "Sensor TDS PPM", Icon: Droplets, desc: "Deteksi Kepekatan Nutrisi (0–9999 PPM)" },
  { label: "Ultrasonik HC-SR04", Icon: Radio, desc: "Monitoring Level Ketinggian Tandon Air" },
  { label: "Solenoid Valve 12V", Icon: Waves, desc: "Otomasi Pengisian Air Bersih" },
  { label: "Pompa Peristaltik", Icon: SlidersHorizontal, desc: "Dosing Presisi Nutrisi Pekat A & B" },
  { label: "Next.js 16", Icon: Layers, desc: "Full-stack React & Server Components" },
  { label: "Tailwind CSS v4", Icon: Code2, desc: "Responsive Design & Dark SCADA Theme" },
  { label: "Recharts Library", Icon: BarChart2, desc: "Visualisasi Grafik Tren Telemetri" },
  { label: "Flask Backend", Icon: Flame, desc: "RESTful Edge API Real-Time Pipeline" },
];

export default function AboutPage() {
  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 space-y-6 overflow-x-hidden">
      {/* ─── 1. HERO BANNER LANDSCAPE ─── */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-[#182117] rounded-3xl border border-[#e5ebd9] dark:border-[#263524] shadow-xs p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5 relative overflow-hidden"
      >
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center bg-gradient-to-br from-[#2e7d32] to-[#15803d] text-white shadow-md flex-shrink-0">
            <Layers className="w-8 h-8 sm:w-9 sm:h-9" />
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1
                className="text-xl sm:text-2xl lg:text-3xl font-black text-zinc-900 dark:text-zinc-100 tracking-tight"
                style={{ fontFamily: "'Outfit',sans-serif" }}
              >
                Hydro<span className="text-[#2e7d32] dark:text-[#4ade80]">Smart</span>
              </h1>
              <span className="px-3 py-0.5 rounded-full text-xs font-bold bg-[#e8f5e9] dark:bg-[#1b2b1a] text-[#2e7d32] dark:text-[#4ade80] border border-[#c8e6c9] dark:border-[#2d472c]">
                v2.0 · PBL 2026
              </span>
            </div>
            <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1 font-medium">
              Sistem Cerdas Monitoring & Kontrol Hidroponik Terintegrasi IoT & AI Computer Vision
            </p>
          </div>
        </div>

        {/* Highlight Pills Kanan */}
        <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
          <div className="px-3 py-1.5 rounded-xl bg-[#f7f9f2] dark:bg-[#151d14] border border-[#e5ebd9] dark:border-[#263524] text-xs font-semibold text-zinc-600 dark:text-zinc-300">
            👥 3 Anggota Tim Pengembang
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-[#e8f5e9] dark:bg-[#1b2b1a] border border-[#c8e6c9] dark:border-[#2d472c] text-xs font-bold text-[#2e7d32] dark:text-[#4ade80]">
            🌱 DFT Pakcoy & Vertikal Selada
          </div>
        </div>
      </motion.div>

      {/* ─── 2. LAPTOP LANDSCAPE GRID (KIRI 7-8 : KANAN 4-5) ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6">
        {/* ─── KOLOM KIRI (LEBAR 60-65%): TENTANG PROYEK, TUJUAN & TECH STACK ─── */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-5">
          {/* Tentang Proyek */}
          <motion.div
            className="bg-white dark:bg-[#182117] rounded-3xl border border-[#e5ebd9] dark:border-[#263524] shadow-xs p-5 sm:p-6 space-y-3"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="flex items-center gap-2 text-sm sm:text-base font-bold text-zinc-900 dark:text-zinc-100">
              <BookOpen className="w-5 h-5 text-[#2e7d32] dark:text-[#4ade80]" />
              <h2 style={{ fontFamily: "'Outfit',sans-serif" }}>Tentang Proyek HydroSmart</h2>
            </div>
            <p className="text-xs sm:text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
              <strong>HydroSmart</strong> adalah sistem monitoring dan kontrol hidroponik modern berbasis Internet of Things (IoT) yang dirancang untuk mendukung otomatisasi budidaya tanaman presisi. Sistem ini menghubungkan sensor-sensor telemetri fisik (*pH, TDS nutrisi, suhu lingkungan, dan level tandon*) ke kontroler gateway secara real-time.
            </p>
            <p className="text-xs sm:text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
              Platform ini mengelola 2 instalasi hidroponik yang berbeda karakteristiknya: 
              <strong> DFT (Deep Flow Technique)</strong> khusus komoditas Pakcoy dengan genangan nutrisi stabil, serta <strong>Menara Tower Vertikal</strong> khusus komoditas Selada Keriting dengan sirkulasi bertingkat hemat tempat.
            </p>
          </motion.div>

          {/* Tujuan Proyek */}
          <motion.div
            className="bg-white dark:bg-[#182117] rounded-3xl border border-[#e5ebd9] dark:border-[#263524] shadow-xs p-5 sm:p-6 space-y-3"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <div className="flex items-center gap-2 text-sm sm:text-base font-bold text-zinc-900 dark:text-zinc-100">
              <Target className="w-5 h-5 text-[#2e7d32] dark:text-[#4ade80]" />
              <h2 style={{ fontFamily: "'Outfit',sans-serif" }}>Tujuan & Sasaran Inovasi</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              {[
                "Otomasi dosis nutrisi presisi menggunakan 2 pompa peristaltik dan 1 solenoid valve pengisian air baku.",
                "Deteksi kondisi daun (klorosis / tip-burn) menggunakan model AI Computer Vision YOLOv8.",
                "Penyajian data telemetri real-time yang dapat diakses fleksibel dari layar laptop maupun smartphone.",
                "Meningkatkan efisiensi pupuk AB Mix dan mencegah kegagalan panen akibat fluktuasi kepekatan nutrisi.",
              ].map((goal, i) => (
                <div
                  key={i}
                  className="p-3.5 rounded-2xl bg-[#f7f9f2] dark:bg-[#151d14] border border-[#e5ebd9] dark:border-[#263524] flex items-start gap-2.5"
                >
                  <div className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 bg-[#e8f5e9] dark:bg-[#1b2b1a] text-[#2e7d32] dark:text-[#4ade80]">
                    <Check className="w-3.5 h-3.5 font-bold" />
                  </div>
                  <p className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed">{goal}</p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Topologi & Blok Diagram Arsitektur IoT */}
          <motion.div
            className="bg-white dark:bg-[#182117] rounded-3xl border border-[#e5ebd9] dark:border-[#263524] shadow-xs p-5 sm:p-6 space-y-4"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm sm:text-base font-bold text-zinc-900 dark:text-zinc-100">
                <Network className="w-5 h-5 text-[#2e7d32] dark:text-[#4ade80]" />
                <h2 style={{ fontFamily: "'Outfit',sans-serif" }}>Topologi & Arsitektur Sistem IoT</h2>
              </div>
              <span className="self-start sm:self-auto px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#e8f5e9] dark:bg-[#1b2b1a] text-[#2e7d32] dark:text-[#4ade80] border border-[#c8e6c9] dark:border-[#2d472c]">
                End-to-End Pipeline
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-stretch">
              {/* Layer 1: Lapangan */}
              <div className="p-4 rounded-2xl bg-[#f7f9f2] dark:bg-[#151d14] border border-[#e5ebd9] dark:border-[#263524] flex flex-col justify-between space-y-2.5 relative">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                      1. Layer Sensor & Aktuator
                    </span>
                    <Radio className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                  </div>
                  <h3 className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-zinc-100">
                    Node DFT & Vertikal
                  </h3>
                  <ul className="text-[11px] text-zinc-500 dark:text-zinc-400 space-y-1 leading-relaxed">
                    <li>• Probe pH, Sensor TDS PPM, Suhu Lingkungan & Ultrasonik HC-SR04</li>
                    <li>• Solenoid Valve 12V & Pompa Peristaltik A/B</li>
                    <li>• Modul Kamera Pemantau Kanopi</li>
                  </ul>
                </div>
                <div className="hidden md:flex items-center justify-end text-[#2e7d32] dark:text-[#4ade80]">
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>

              {/* Layer 2: Edge Gateway */}
              <div className="p-4 rounded-2xl bg-[#e8f5e9]/60 dark:bg-[#1b2b1a]/80 border border-[#c8e6c9] dark:border-[#2d472c] flex flex-col justify-between space-y-2.5">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#2e7d32] dark:text-[#4ade80]">
                      2. Edge Gateway & AI
                    </span>
                    <Server className="w-4 h-4 text-[#2e7d32] dark:text-[#4ade80]" />
                  </div>
                  <h3 className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-zinc-100">
                    Raspberry Pi 3
                  </h3>
                  <ul className="text-[11px] text-zinc-600 dark:text-zinc-300 space-y-1 leading-relaxed">
                    <li>• Flask REST API (:5000) & Database Historis</li>
                    <li>• AI Vision YOLOv8 & Stream MJPEG (:5001)</li>
                    <li>• Kontrol Fuzzy Logic Dosing Nutrisi</li>
                  </ul>
                </div>
                <div className="hidden md:flex items-center justify-end text-[#2e7d32] dark:text-[#4ade80]">
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>

              {/* Layer 3: Aplikasi & Cloud Tunnel */}
              <div className="p-4 rounded-2xl bg-[#e0f2fe]/50 dark:bg-[#12283a]/60 border border-[#bae6fd] dark:border-[#1e405e] flex flex-col justify-between space-y-2.5">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#0284c7] dark:text-[#38bdf8]">
                      3. Web App & Akses Publik
                    </span>
                    <Globe className="w-4 h-4 text-[#0284c7] dark:text-[#38bdf8]" />
                  </div>
                  <h3 className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-zinc-100">
                    Next.js 16 + Cloudflare Tunnel
                  </h3>
                  <ul className="text-[11px] text-zinc-600 dark:text-zinc-300 space-y-1 leading-relaxed">
                    <li>• Reverse Proxy Rewrites (`/api/*` & `/video_feed`)</li>
                    <li>• Dashboard SCADA Laptop & Smartphone</li>
                    <li>• Proteksi Role & Kalender HSS/HST</li>
                  </ul>
                </div>
                <span className="text-[10px] font-mono font-bold text-[#0284c7] dark:text-[#38bdf8]">
                  HTTPS Secure Access
                </span>
              </div>
            </div>
          </motion.div>

          {/* Teknologi yang Digunakan (Tech Stack Landscape Grid) */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 px-1 text-sm sm:text-base font-bold text-zinc-900 dark:text-zinc-100">
              <Code2 className="w-5 h-5 text-[#2e7d32] dark:text-[#4ade80]" />
              <h2 style={{ fontFamily: "'Outfit',sans-serif" }}>Teknologi & Komponen Sistem</h2>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3">
              {TECH_STACK.map(({ label, Icon, desc }, i) => (
                <motion.div
                  key={label}
                  className="bg-white dark:bg-[#182117] rounded-2xl border border-[#e5ebd9] dark:border-[#263524] shadow-xs p-3.5 flex flex-col justify-between transition-all hover:shadow-sm"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03 }}
                >
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-2 bg-[#e8f5e9] dark:bg-[#1b2b1a] text-[#2e7d32] dark:text-[#4ade80]">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 truncate">{label}</h3>
                    <p className="text-[11px] text-zinc-400 dark:text-zinc-500 line-clamp-2 mt-0.5">{desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        {/* ─── KOLOM KANAN (LEBAR 35-40%): TIM PENGEMBANG (3 ORANG) & KONTAK ─── */}
        <div className="lg:col-span-5 xl:col-span-4 space-y-5">
          {/* Card Tim Pengembang 3 Orang */}
          <motion.div
            className="bg-white dark:bg-[#182117] rounded-3xl border border-[#e5ebd9] dark:border-[#263524] shadow-xs p-5 sm:p-6 space-y-4"
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <div className="flex items-center justify-between pb-1 border-b border-[#f0f4ea] dark:border-[#263524]">
              <div className="flex items-center gap-2 text-sm sm:text-base font-bold text-zinc-900 dark:text-zinc-100">
                <Users className="w-5 h-5 text-[#2e7d32] dark:text-[#4ade80]" />
                <h2 style={{ fontFamily: "'Outfit',sans-serif" }}>Tim Pengembang PBL</h2>
              </div>
              <span className="text-xs font-bold text-zinc-400 dark:text-zinc-500">3 Anggota</span>
            </div>

            <div className="space-y-3.5">
              {TEAM.map((member) => (
                <div
                  key={member.name}
                  className="p-4 rounded-2xl bg-[#f7f9f2] dark:bg-[#151d14] border border-[#e5ebd9] dark:border-[#263524] transition-all hover:border-[#2e7d32] dark:hover:border-[#4ade80]"
                >
                  <div className="flex items-center gap-3 mb-2">
                    <div
                      className="w-11 h-11 rounded-2xl flex items-center justify-center font-black text-white text-sm shadow-xs flex-shrink-0"
                      style={{ background: member.color }}
                    >
                      {member.initials}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3
                        className="font-bold text-sm text-zinc-900 dark:text-zinc-100 truncate"
                        style={{ fontFamily: "'Outfit',sans-serif" }}
                      >
                        {member.name}
                      </h3>
                      <span
                        className="inline-block mt-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold"
                        style={{
                          background: `${member.color}15`,
                          color: member.color,
                        }}
                      >
                        {member.role}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed pl-1">
                    {member.desc}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Card Kontak & Informasi Repository */}
          <motion.div
            className="bg-white dark:bg-[#182117] rounded-3xl border border-[#e5ebd9] dark:border-[#263524] shadow-xs p-5 sm:p-6 space-y-3"
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.15 }}
          >
            <h3
              className="text-sm font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2"
              style={{ fontFamily: "'Outfit',sans-serif" }}
            >
              <ShieldCheck className="w-4 h-4 text-[#2e7d32] dark:text-[#4ade80]" />
              <span>Saluran Resmi & Kontak</span>
            </h3>

            <div className="space-y-2 text-xs">
              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between p-3 rounded-2xl bg-[#f7f9f2] dark:bg-[#151d14] border border-[#e5ebd9] dark:border-[#263524] hover:bg-[#e8f5e9] dark:hover:bg-[#1b2b1a] transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <Globe className="w-4 h-4 text-[#2e7d32] dark:text-[#4ade80]" />
                  <span className="font-semibold text-zinc-700 dark:text-zinc-300">GitHub Repository</span>
                </div>
                <span className="text-[11px] text-zinc-400 font-mono">github.com/hydrosmart</span>
              </a>

              <a
                href="mailto:fajarntn56@gmail.com"
                className="flex items-center justify-between p-3 rounded-2xl bg-[#f7f9f2] dark:bg-[#151d14] border border-[#e5ebd9] dark:border-[#263524] hover:bg-[#e8f5e9] dark:hover:bg-[#1b2b1a] transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-[#0284c7] dark:text-[#38bdf8]" />
                  <span className="font-semibold text-zinc-700 dark:text-zinc-300">Email Pengembang</span>
                </div>
                <span className="text-[11px] text-zinc-400 font-mono">fajarntn56@gmail.com</span>
              </a>

              <div className="flex items-center justify-between p-3 rounded-2xl bg-[#f7f9f2] dark:bg-[#151d14] border border-[#e5ebd9] dark:border-[#263524]">
                <div className="flex items-center gap-2.5">
                  <Share2 className="w-4 h-4 text-[#d97706] dark:text-[#fbbf24]" />
                  <span className="font-semibold text-zinc-700 dark:text-zinc-300">Status Proyek</span>
                </div>
                <span className="text-[11px] font-bold text-[#2e7d32] dark:text-[#4ade80]">PBL S3 Aktif (2026)</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
