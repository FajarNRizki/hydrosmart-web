"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Link from "next/link";
import { Eye, EyeOff, Leaf, Mail, Lock, ArrowRight, AlertCircle } from "lucide-react";

/* ── Reusable input wrapper with icon (placed outside component to prevent unmounting on typing) ── */
function InputIcon({
  icon: Icon, type = "text", placeholder, value, onChange, rightSlot,
}: {
  icon: React.ElementType;
  type?: string;
  placeholder: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  rightSlot?: React.ReactNode;
}) {
  return (
    <div
      className="flex items-center gap-2.5 rounded-2xl border transition-all duration-200 focus-within:ring-2 focus-within:ring-emerald-500/20 focus-within:border-emerald-500"
      style={{
        background: "var(--bg-secondary)",
        border: "1.5px solid var(--border)",
        padding: "0 1rem",
        borderRadius: "0.875rem",
      }}
    >
      <Icon className="w-4 h-4 flex-shrink-0" style={{ color: "#7a9c70" }} />
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className="flex-1 py-3.5 bg-transparent outline-none text-sm"
        style={{ color: "var(--text-primary)", fontFamily: "'Inter', sans-serif" }}
      />
      {rightSlot}
    </div>
  );
}

export default function LoginPage() {
  const router = useRouter();
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [forgotMode, setForgotMode] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!form.email || !form.password) { setError("Email dan password wajib diisi."); return; }
    if (!form.email.includes("@"))    { setError("Format email tidak valid."); return; }
    if (form.password.length < 6)    { setError("Password minimal 6 karakter."); return; }

    setLoading(true);

    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.email.trim().toLowerCase(),
          password: form.password,
        }),
      });

      const data = await res.json().catch(() => null);

      if (res.ok) {
        const userData = {
          id: data?.user_id ? String(data.user_id) : "user-001",
          name: data?.nama || data?.name || form.email.split("@")[0],
          email: form.email.trim().toLowerCase(),
          role: data?.role === "admin" ? "admin" : "user",
        };
        localStorage.setItem("hydrosmart_user", JSON.stringify(userData));
        window.dispatchEvent(new CustomEvent("hydrosmart_user_changed", { detail: userData }));
        router.replace("/dashboard");
      } else {
        // Jika server menolak
        setError(data?.message || data?.error || "Email atau password salah.");
      }
    } catch (err) {
      console.error("Gagal terhubung ke server:", err);
      setError("Gagal terhubung ke server Gateway. Pastikan backend Flask dan koneksi jaringan aktif.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen py-8 px-4 flex flex-col items-center justify-center relative overflow-hidden"
      style={{ background: "linear-gradient(160deg, #f0faf0 0%, #FAFAE6 40%, #e8f5e9 100%)" }}>

      {/* Background blobs */}
      <div className="absolute top-0 right-0 w-72 h-72 rounded-full opacity-30 pointer-events-none"
        style={{ background: "radial-gradient(circle, #4CAF2F33, transparent)", transform: "translate(30%, -30%)" }} />
      <div className="absolute bottom-0 left-0 w-80 h-80 rounded-full opacity-20 pointer-events-none"
        style={{ background: "radial-gradient(circle, #2E7D3233, transparent)", transform: "translate(-30%, 30%)" }} />

      <div className="w-full max-w-sm z-10">

        {/* Logo */}
        <motion.div className="text-center mb-6"
          initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-2"
            style={{ background: "linear-gradient(135deg, #4CAF2F, #2E7D32)", boxShadow: "0 6px 24px rgba(76,175,47,0.35)" }}>
            <Leaf className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-3xl font-black" style={{ fontFamily: "'Outfit',sans-serif", color: "#1a2e1c" }}>
            Hydro<span style={{ color: "#4CAF2F" }}>Smart</span>
          </h1>
          <p className="text-sm mt-1" style={{ color: "#7a9c70" }}>Masuk ke sistem monitoring hidroponik</p>
        </motion.div>

        {/* Card */}
        <motion.div className="glass-card p-6"
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>

          {!forgotMode ? (
            <>
              <h2 className="text-xl font-bold mb-4" style={{ color: "#1a2e1c", fontFamily: "'Outfit',sans-serif" }}>
                Masuk Akun
              </h2>

              {/* Error banner */}
              {error && (
                <motion.div className="mb-4 p-3 rounded-xl text-sm font-medium flex items-center gap-2"
                  style={{ background: "rgba(244,67,54,0.1)", color: "#c62828", border: "1px solid rgba(244,67,54,0.2)" }}
                  initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}>
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  {error}
                </motion.div>
              )}

              <form onSubmit={handleLogin} className="space-y-4">
                {/* Email */}
                <div>
                  <label className="block text-sm font-semibold mb-1.5" style={{ color: "#4a6741" }}>Email</label>
                  <InputIcon
                    icon={Mail}
                    type="email"
                    placeholder="nama@email.com"
                    value={form.email}
                    onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                  />
                </div>

                {/* Password */}
                <div>
                  <label className="block text-sm font-semibold mb-1.5" style={{ color: "#4a6741" }}>Password</label>
                  <InputIcon
                    icon={Lock}
                    type={showPass ? "text" : "password"}
                    placeholder="Minimal 6 karakter"
                    value={form.password}
                    onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                    rightSlot={
                      <button type="button" onClick={() => setShowPass(!showPass)}
                        className="flex-shrink-0 p-1" style={{ color: "#7a9c70" }}>
                        {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    }
                  />
                </div>

                {/* Forgot password */}
                <div className="flex justify-end">
                  <button type="button" onClick={() => setForgotMode(true)}
                    className="text-sm font-semibold" style={{ color: "#4CAF2F" }}>
                    Lupa password?
                  </button>
                </div>

                {/* Submit */}
                <button type="submit" disabled={loading}
                  className="btn-hydro w-full flex items-center justify-center gap-2 mt-2">
                  {loading
                    ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    : <><span>Masuk</span><ArrowRight className="w-4 h-4" /></>
                  }
                </button>
              </form>

              <p className="text-center text-sm mt-5" style={{ color: "#7a9c70" }}>
                Belum punya akun?{" "}
                <Link href="/register" className="font-semibold" style={{ color: "#4CAF2F" }}>Daftar sekarang</Link>
              </p>
            </>
          ) : (
            /* Forgot Password Mode */
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <h2 className="text-xl font-bold mb-2" style={{ color: "#1a2e1c", fontFamily: "'Outfit',sans-serif" }}>
                Reset Password
              </h2>
              <p className="text-sm mb-5" style={{ color: "#7a9c70" }}>Masukkan email Anda, kami kirimkan link reset.</p>
              <div
                className="flex items-center gap-2.5 mb-4"
                style={{
                  background: "var(--bg-secondary)",
                  border: "1.5px solid var(--border)",
                  padding: "0 1rem",
                  borderRadius: "0.875rem",
                }}>
                <Mail className="w-4 h-4 flex-shrink-0" style={{ color: "#7a9c70" }} />
                <input type="email" placeholder="nama@email.com"
                  className="flex-1 py-3.5 bg-transparent outline-none text-sm"
                  style={{ color: "var(--text-primary)", fontFamily: "'Inter', sans-serif" }} />
              </div>
              <button className="btn-hydro w-full mb-3">Kirim Link Reset</button>
              <button onClick={() => setForgotMode(false)} className="btn-outline w-full text-sm">
                ← Kembali ke Login
              </button>
            </motion.div>
          )}
        </motion.div>

        <p className="text-center text-xs mt-6" style={{ color: "#a0b8a0" }}>
          HydroSmart v1.0 · IoT Hydroponic System
        </p>
      </div>
    </div>
  );
}
