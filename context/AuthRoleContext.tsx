"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from "react";
import { ShieldCheck, Lock, X, AlertCircle } from "lucide-react";

export type UserRole = "admin" | "user";

export interface UserProfile {
  name: string;
  email: string;
  role: UserRole;
}

export interface AuthRoleContextType {
  user: UserProfile;
  userRole: UserRole;
  isAdmin: boolean;
  setUserRole: (role: UserRole) => void;
  toggleRole: () => void;
  updateUser: (data: Partial<UserProfile>) => void;
}

const STORAGE_KEY = "hydrosmart_user";
const ADMIN_AUTH_PIN = process.env.NEXT_PUBLIC_ADMIN_PIN || "HYDRO2026";

const DEFAULT_USER: UserProfile = {
  name: "Operator HydroSmart",
  email: "operator@hydrosmart.id",
  role: "user",
};

const AuthRoleContext = createContext<AuthRoleContextType | undefined>(undefined);

export function AuthRoleProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile>(DEFAULT_USER);
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState("");

  // Inisialisasi dari localStorage & sinkronisasi perubahan sesi
  useEffect(() => {
    const syncFromStorage = () => {
      if (typeof window === "undefined") return;
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          setUser({
            name: parsed.name || DEFAULT_USER.name,
            email: parsed.email || DEFAULT_USER.email,
            role: parsed.role === "admin" ? "admin" : "user",
          });
        } catch {
          // ignore error
        }
      } else {
        setUser(DEFAULT_USER);
      }
    };

    syncFromStorage();
    window.addEventListener("hydrosmart_user_changed", syncFromStorage);
    window.addEventListener("storage", syncFromStorage);
    return () => {
      window.removeEventListener("hydrosmart_user_changed", syncFromStorage);
      window.removeEventListener("storage", syncFromStorage);
    };
  }, []);

  const setUserRole = useCallback((role: UserRole) => {
    setUser((prev) => {
      const updated = { ...prev, role };
      if (typeof window !== "undefined") {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        window.dispatchEvent(new CustomEvent("hydrosmart_user_changed", { detail: updated }));
      }
      return updated;
    });
  }, []);

  const toggleRole = useCallback(() => {
    // Menurunkan hak akses ke Operator bisa langsung; naik ke Administrator wajib verifikasi PIN
    if (user.role === "admin") {
      setUser((prev) => {
        const updated: UserProfile = {
          ...prev,
          role: "user",
          name: prev.name.includes("HydroSmart") ? "Operator HydroSmart" : prev.name,
          email: prev.email.includes("@hydrosmart.id") ? "operator@hydrosmart.id" : prev.email,
        };
        if (typeof window !== "undefined") {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
          window.dispatchEvent(new CustomEvent("hydrosmart_user_changed", { detail: updated }));
        }
        return updated;
      });
    } else {
      setPinInput("");
      setPinError("");
      setShowAdminModal(true);
    }
  }, [user.role]);

  const handleConfirmAdminPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() !== ADMIN_AUTH_PIN) {
      setPinError("PIN Otorisasi Administrator tidak valid.");
      return;
    }

    setUser((prev) => {
      const updated: UserProfile = {
        ...prev,
        role: "admin",
        name: prev.name.includes("HydroSmart") ? "Admin HydroSmart" : prev.name,
        email: prev.email.includes("@hydrosmart.id") ? "admin@hydrosmart.id" : prev.email,
      };
      if (typeof window !== "undefined") {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        window.dispatchEvent(new CustomEvent("hydrosmart_user_changed", { detail: updated }));
      }
      return updated;
    });
    setShowAdminModal(false);
    setPinInput("");
    setPinError("");
  };

  const updateUser = useCallback((data: Partial<UserProfile>) => {
    setUser((prev) => {
      const updated = { ...prev, ...data };
      if (typeof window !== "undefined") {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        window.dispatchEvent(new CustomEvent("hydrosmart_user_changed", { detail: updated }));
      }
      return updated;
    });
  }, []);

  const value = useMemo(
    () => ({
      user,
      userRole: user.role,
      isAdmin: user.role === "admin",
      setUserRole,
      toggleRole,
      updateUser,
    }),
    [user, setUserRole, toggleRole, updateUser]
  );

  return (
    <AuthRoleContext.Provider value={value}>
      {children}

      {/* Modal Verifikasi PIN Administrator */}
      {showAdminModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-sm bg-white dark:bg-[#182117] border border-[#e5ebd9] dark:border-[#263524] rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#e8f5e9] dark:bg-[#1b2b1a] flex items-center justify-center text-[#2e7d32] dark:text-[#4ade80]">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3
                    className="text-sm font-bold text-zinc-900 dark:text-zinc-100"
                    style={{ fontFamily: "'Outfit',sans-serif" }}
                  >
                    Otorisasi Administrator
                  </h3>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    Kendali aktuator memerlukan verifikasi PIN
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAdminModal(false)}
                className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400 cursor-pointer"
                aria-label="Tutup dialog otorisasi"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {pinError && (
              <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-[#2d1414] border border-rose-200 dark:border-rose-900 text-rose-600 dark:text-rose-400 text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{pinError}</span>
              </div>
            )}

            <form onSubmit={handleConfirmAdminPin} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-zinc-600 dark:text-zinc-300 mb-1.5">
                  Masukkan PIN Otorisasi Admin
                </label>
                <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-[#e5ebd9] dark:border-[#263524] bg-[#f7f9f2] dark:bg-[#151d14] focus-within:border-[#2e7d32]">
                  <Lock className="w-4 h-4 text-zinc-400 shrink-0" />
                  <input
                    type="password"
                    autoFocus
                    value={pinInput}
                    onChange={(e) => {
                      setPinInput(e.target.value);
                      if (pinError) setPinError("");
                    }}
                    placeholder="Masukkan PIN Admin..."
                    className="w-full bg-transparent text-sm font-mono font-bold text-zinc-900 dark:text-zinc-100 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowAdminModal(false)}
                  className="flex-1 py-2.5 rounded-xl text-xs font-bold border border-[#e5ebd9] dark:border-[#263524] text-zinc-600 dark:text-zinc-300 hover:bg-[#f0f4ea] dark:hover:bg-[#1f2b1e] cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl text-xs font-bold text-white bg-[#2e7d32] hover:bg-[#256628] cursor-pointer shadow-xs"
                >
                  Verifikasi Admin
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AuthRoleContext.Provider>
  );
}

export function useAuthRole() {
  const context = useContext(AuthRoleContext);
  if (!context) {
    throw new Error("useAuthRole must be used within an AuthRoleProvider");
  }
  return context;
}

