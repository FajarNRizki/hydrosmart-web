"use client";

import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  LineChart,
  SlidersHorizontal,
  History,
  User,
  Video,
  Info,
  LogOut,
  Leaf,
  Lock,
  ShieldCheck,
  UserCheck,
  RefreshCw,
  Sprout,
  Layers,
  CalendarDays,
} from "lucide-react";
import { useAuthRole } from "@/context/AuthRoleContext";
import { useHydroSystem } from "@/context/HydroSystemContext";

const menuItems = [
  {
    section: "Utama",
    items: [
      { href: "/dashboard",     label: "Dashboard",       Icon: LayoutDashboard,   adminOnly: false },
      { href: "/monitoring",    label: "Monitoring",      Icon: LineChart,         adminOnly: false },
      { href: "/calendar",      label: "Kalender Tanam",  Icon: CalendarDays,      adminOnly: false },
      { href: "/iot-dashboard", label: "Live Cam & AI",   Icon: Video,             adminOnly: false },
      { href: "/control",       label: "Kontrol Sistem",  Icon: SlidersHorizontal, adminOnly: true },
      { href: "/history",       label: "Riwayat Data",    Icon: History,           adminOnly: false },
    ],
  },
  {
    section: "Sistem & Akun",
    items: [
      { href: "/profile", label: "Profil Akun",    Icon: User, adminOnly: false },
      { href: "/about",   label: "Tentang Sistem", Icon: Info, adminOnly: false },
    ],
  },
];

export default function DesktopSidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isAdmin, toggleRole } = useAuthRole();
  const { activeSystem } = useHydroSystem();
  const isDft = activeSystem === "DFT";

  const logout = () => {
    localStorage.removeItem("hydrosmart_user");
    router.replace("/login");
  };

  return (
    <aside className="hidden md:flex md:w-60 lg:w-64 md:flex-col md:fixed md:inset-y-0 z-30 border-r border-[#e5ebd9] dark:border-[#263524] bg-white dark:bg-[#161d15] shadow-xs">
      {/* Brand Header */}
      <div className="h-14 flex items-center justify-between px-4 border-b border-[#e5ebd9] dark:border-[#263524]">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#2e7d32] flex items-center justify-center shadow-xs">
            <Leaf className="w-4 h-4 text-white" />
          </div>
          <div>
            <span
              className="font-bold text-sm text-zinc-900 dark:text-zinc-100 tracking-tight"
              style={{ fontFamily: "'Outfit',sans-serif" }}
            >
              HydroSmart
            </span>
            <span className="block text-[10px] text-zinc-400 dark:text-zinc-500 font-medium leading-none">
              Smart IoT Monitoring
            </span>
          </div>
        </div>

        {/* Current node indicator */}
        <span
          className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#e8f5e9] dark:bg-[#1b2b1a] text-[#2e7d32] dark:text-[#4ade80] border border-[#c8e6c9] dark:border-[#2d472c]"
          title={`Sistem Aktif: ${activeSystem}`}
        >
          {isDft ? <Sprout size={11} className="text-[#2e7d32] dark:text-[#4ade80]" /> : <Layers size={11} className="text-teal-600 dark:text-teal-400" />}
          <span>{activeSystem}</span>
        </span>
      </div>

      {/* Navigation Links */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {menuItems.map(({ section, items }) => (
          <div key={section}>
            <p className="px-2.5 text-[10px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 mb-1.5">
              {section}
            </p>
            <div className="space-y-0.5">
              {items.map(({ href, label, Icon, adminOnly }) => {
                const active = pathname === href;
                const locked = adminOnly && !isAdmin;

                return (
                  <button
                    key={href}
                    type="button"
                    onClick={() => {
                      if (!locked) router.push(href);
                    }}
                    disabled={locked}
                    className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-xs font-medium transition-all ${
                      active
                        ? "bg-[#eef5e6] dark:bg-[#202d1f] text-[#2e7d32] dark:text-[#4ade80] font-bold border border-[#d5e4c2] dark:border-[#2d472c] shadow-2xs"
                        : locked
                        ? "text-zinc-400 dark:text-zinc-600 cursor-not-allowed hover:bg-transparent"
                        : "text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white hover:bg-[#f0f4ea] dark:hover:bg-[#1f2b1e]"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon
                        className={`w-4 h-4 ${
                          active
                            ? "text-[#2e7d32] dark:text-[#4ade80]"
                            : locked
                            ? "text-zinc-400 dark:text-zinc-600"
                            : "text-zinc-500 dark:text-zinc-400"
                        }`}
                      />
                      <span>{label}</span>
                    </div>

                    {locked ? (
                      <span className="flex items-center gap-1 text-[10px] text-zinc-400 dark:text-zinc-600">
                        <Lock size={12} />
                      </span>
                    ) : active ? (
                      <span className="w-1.5 h-1.5 rounded-full bg-[#2e7d32] dark:bg-[#4ade80]" />
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* User Footer Profile & Role */}
      <div className="p-3 border-t border-[#e5ebd9] dark:border-[#263524] space-y-2">
        <div className="p-2.5 rounded-xl bg-[#f7f9f2] dark:bg-[#1b241a] border border-[#e5ebd9] dark:border-[#263524] space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-[#2e7d32] text-white flex items-center justify-center text-xs font-bold">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 truncate">{user.name}</p>
                <p className="text-[10px] text-zinc-400 dark:text-zinc-500 truncate">{user.email}</p>
              </div>
            </div>
          </div>

          {/* Role Badge + Switcher Button */}
          <div className="flex items-center justify-between gap-1 pt-1.5 border-t border-[#e5ebd9] dark:border-[#263524]">
            <div
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                isAdmin
                  ? "bg-[#e8f5e9] dark:bg-[#1b2b1a] text-[#2e7d32] dark:text-[#4ade80] border-[#c8e6c9] dark:border-[#2d472c]"
                  : "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-700"
              }`}
            >
              {isAdmin ? <ShieldCheck size={11} /> : <UserCheck size={11} />}
              <span>{isAdmin ? "Administrator" : "Operator / Viewer"}</span>
            </div>

            <button
              type="button"
              onClick={toggleRole}
              title={isAdmin ? "Turunkan ke mode Operator / Viewer" : "Verifikasi PIN untuk masuk mode Administrator"}
              className="text-[10px] font-semibold text-zinc-500 dark:text-zinc-400 hover:text-[#2e7d32] dark:hover:text-[#4ade80] flex items-center gap-1 px-1.5 py-0.5 rounded hover:bg-white dark:hover:bg-[#232f21] cursor-pointer transition-colors"
            >
              <RefreshCw size={10} />
              <span>Ganti</span>
            </button>
          </div>
        </div>

        {/* Logout */}
        <button
          type="button"
          onClick={logout}
          className="w-full flex items-center justify-center gap-1.5 py-1.5 text-[11px] font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-colors cursor-pointer"
        >
          <LogOut size={13} />
          <span>Keluar Akun</span>
        </button>
      </div>
    </aside>
  );
}
