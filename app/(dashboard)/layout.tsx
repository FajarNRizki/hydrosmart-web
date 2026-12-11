"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import BottomNav from "@/components/layout/BottomNav";
import Header from "@/components/layout/Header";
import SideMenu from "@/components/layout/SideMenu";
import DesktopSidebar from "@/components/layout/DesktopSidebar";
import { useAuthRole } from "@/context/AuthRoleContext";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [sideOpen, setSideOpen] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const { user } = useAuthRole();

  useEffect(() => {
    if (typeof window === "undefined") return;
    const raw = localStorage.getItem("hydrosmart_user");
    if (!raw) {
      router.replace("/login");
      return;
    }
    try {
      const parsed = JSON.parse(raw);
      if (!parsed || (!parsed.email && !parsed.name)) {
        localStorage.removeItem("hydrosmart_user");
        router.replace("/login");
        return;
      }
      setAuthChecked(true);
    } catch {
      localStorage.removeItem("hydrosmart_user");
      router.replace("/login");
    }
  }, [router]);

  if (!authChecked) {
    return (
      <div className="min-h-dvh bg-[#f7f9f2] dark:bg-[#0f140e] flex items-center justify-center text-zinc-600 dark:text-zinc-300">
        <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-white dark:bg-[#182117] border border-[#e5ebd9] dark:border-[#263524] shadow-xs text-xs font-bold">
          <div className="w-4 h-4 border-2 border-[#2e7d32] dark:border-[#4ade80] border-t-transparent rounded-full animate-spin" />
          <span>Memverifikasi sesi pengguna...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-[#f7f9f2] dark:bg-[#0f140e] flex flex-col md:flex-row text-zinc-900 dark:text-zinc-100">
      {/* Desktop Persistent Sidebar (hidden on mobile, visible md+) */}
      <DesktopSidebar />

      {/* Main Content Area (offset left on desktop by sidebar width) */}
      <div className="flex-1 md:pl-60 lg:pl-64 flex flex-col min-h-dvh w-full">
        <Header onMenuOpen={() => setSideOpen(true)} />
        <SideMenu open={sideOpen} onClose={() => setSideOpen(false)} user={user} />
        
        <main className="flex-1 pb-20 md:pb-8 pt-14 w-full overflow-x-hidden">
          {children}
        </main>

        {/* Mobile Floating Bottom Nav (flex on mobile, hidden md+) */}
        <BottomNav />
      </div>
    </div>
  );
}
