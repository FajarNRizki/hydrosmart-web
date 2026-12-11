"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Link from "next/link";
import { Eye, EyeOff, User, Mail, Lock, ArrowRight, Leaf, AlertCircle, CheckCircle2, XCircle } from "lucide-react";

/* ─── Reusable flex-row input with icon (stateless to prevent focus loss) ─── */
function InputRow({
  icon: Icon, type = "text", placeholder, value, onChange, rightSlot, hasError, id, name, autoComplete,
}: {
  icon: React.ElementType;
  type?: string;
  placeholder: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  rightSlot?: React.ReactNode;
  hasError?: boolean;
  id?: string;
  name?: string;
  autoComplete?: string;
}) {
  return (
    <div
      className={`flex items-center gap-2.5 transition-colors duration-150 rounded-[0.875rem] px-4 border focus-within:ring-2 focus-within:ring-emerald-500/20 ${
        hasError ? "border-red-500" : "border-[var(--border)] focus-within:border-emerald-500"
      }`}
      style={{
        background: "var(--bg-secondary)",
      }}>
      <Icon className="w-4 h-4 flex-shrink-0 text-[#7a9c70]" />
      <input
        id={id}
        name={name}
        autoComplete={autoComplete}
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

/* ─── Error hint ─────────────────────────────────────────── */
const ErrMsg = ({ msg }: { msg?: string }) =>
  msg ? (
    <p className="text-xs mt-1.5 flex items-center gap-1" style={{ color: "#F44336" }}>
      <AlertCircle className="w-3 h-3 flex-shrink-0" />
      {msg}
    </p>
  ) : null;

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "", agree: false });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [step] = useState(1);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) {
      e.name = "Nama lengkap wajib diisi.";
    } else if (form.name.trim().length < 3) {
      e.name = "Nama minimal 3 karakter.";
    }

    if (!form.email.trim()) {
      e.email = "Email wajib diisi.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      e.email = "Format email tidak valid.";
    }

    if (!form.password) {
      e.password = "Password wajib diisi.";
    } else if (form.password.length < 6) {
      e.password = "Password minimal 6 karakter.";
    }

    if (!form.confirm) {
      e.confirm = "Konfirmasi password wajib diisi.";
    } else if (form.password !== form.confirm) {
      e.confirm = "Password dan konfirmasi password tidak cocok.";
    }

    if (!form.agree) {
      e.agree = "Anda harus menyetujui syarat & ketentuan.";
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);
    setSuccessMsg(null);

    if (!validate()) return;
    setLoading(true);

    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          nama: form.name.trim(),
          email: form.email.trim().toLowerCase(),
          password: form.password,
          confirm_password: form.confirm,
        }),
      });

      const data = await res.json().catch(() => null);

      if (res.ok) {
        const msg = data?.message || "Akun berhasil terdaftar ke database SQLite!";
        setSuccessMsg(msg);

        // Simpan sesi ke localStorage (default role: user/operator)
        const userData = {
          id: data?.user_id ? String(data.user_id) : `user-${Date.now()}`,
          name: form.name.trim(),
          email: form.email.trim().toLowerCase(),
          role: data?.role === "admin" ? "admin" : "user",
        };
        localStorage.setItem("hydrosmart_user", JSON.stringify(userData));
        window.dispatchEvent(new CustomEvent("hydrosmart_user_changed", { detail: userData }));

        // Arahkan ke dashboard setelah 1.5 detik agar pesan sukses terbaca
        setTimeout(() => {
          router.replace("/dashboard");
        }, 1500);
      } else {
        // Tampilkan pesan error dari backend Flask
        const errorText = data?.message || data?.error || `Registrasi gagal (status ${res.status})`;
        setServerError(errorText);
      }
    } catch (err) {
      console.error("Gagal terhubung ke gateway:", err);
      setServerError(
        "Gagal terhubung ke server Gateway. Pastikan backend aktif dan terhubung ke jaringan."
      );
    } finally {
      setLoading(false);
    }
  };

  const strengthScore = (): number => {
    let s = 0;
    if (form.password.length >= 8) s++;
    if (/[A-Z]/.test(form.password)) s++;
    if (/[0-9]/.test(form.password)) s++;
    if (/[^A-Za-z0-9]/.test(form.password)) s++;
    return s;
  };

  const strengthLabel = ["", "Lemah", "Sedang", "Kuat", "Sangat Kuat"];
  const strengthColor = ["", "#F44336", "#FF9800", "#4CAF2F", "#2E7D32"];
  const score = strengthScore();
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm(f => ({ ...f, [k]: e.target.value }));
    if (errors[k]) setErrors(prev => ({ ...prev, [k]: "" }));
  };

  return (
    <div className="min-h-screen py-8 px-4 flex flex-col items-center justify-center relative overflow-y-auto"
      style={{ background: "linear-gradient(160deg, #f0faf0 0%, #FAFAE6 40%, #e8f5e9 100%)" }}>

      <div className="absolute top-0 right-0 w-72 h-72 rounded-full opacity-30 pointer-events-none"
        style={{ background: "radial-gradient(circle, #4CAF2F33, transparent)", transform: "translate(30%, -30%)" }} />
      <div className="absolute bottom-0 left-0 w-80 h-80 rounded-full opacity-20 pointer-events-none"
        style={{ background: "radial-gradient(circle, #2E7D3233, transparent)", transform: "translate(-30%, 30%)" }} />

      <div className="w-full max-w-sm z-10">

        {/* Logo */}
        <motion.div className="text-center mb-6" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-2"
            style={{ background: "linear-gradient(135deg, #4CAF2F, #2E7D32)", boxShadow: "0 6px 24px rgba(76,175,47,0.35)" }}>
            <Leaf className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-2xl font-black" style={{ fontFamily: "'Outfit',sans-serif", color: "#1a2e1c" }}>
            Daftar Akun <span style={{ color: "#4CAF2F" }}>HydroSmart</span>
          </h1>
        </motion.div>

        {/* Progress bar */}
        <div className="flex gap-2 mb-5">
          {[1, 2].map(s => (
            <div key={s} className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ background: "rgba(76,175,47,0.15)" }}>
              <div className="h-full rounded-full transition-all duration-500"
                style={{ background: "#4CAF2F", width: step >= s ? "100%" : "0%" }} />
            </div>
          ))}
        </div>

        <motion.div className="glass-card p-6"
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>

          <form onSubmit={handleRegister} className="space-y-4">

            {/* Server Error Notification */}
            {serverError && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-3.5 rounded-xl flex items-start gap-2.5 text-xs font-medium"
                style={{
                  background: "rgba(244, 67, 54, 0.1)",
                  border: "1px solid rgba(244, 67, 54, 0.3)",
                  color: "#b71c1c",
                }}
              >
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: "#F44336" }} />
                <div className="flex-1">
                  <p className="font-semibold">Registrasi Gagal</p>
                  <p className="mt-0.5 opacity-90 leading-relaxed">{serverError}</p>
                </div>
              </motion.div>
            )}

            {/* Success Notification */}
            {successMsg && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-3.5 rounded-xl flex items-start gap-2.5 text-xs font-medium"
                style={{
                  background: "rgba(76, 175, 47, 0.12)",
                  border: "1px solid rgba(76, 175, 47, 0.3)",
                  color: "#1e5e22",
                }}
              >
                <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: "#4CAF2F" }} />
                <div className="flex-1">
                  <p className="font-semibold">Registrasi Berhasil</p>
                  <p className="mt-0.5 opacity-90 leading-relaxed">{successMsg}</p>
                </div>
              </motion.div>
            )}

            {/* Nama */}
            <div>
              <label className="block text-sm font-semibold mb-1.5" style={{ color: "#4a6741" }}>Nama Lengkap</label>
              <InputRow
                id="name"
                name="name"
                autoComplete="name"
                icon={User}
                placeholder="Masukkan nama lengkap"
                value={form.name}
                onChange={set("name")}
                hasError={!!errors.name}
              />
              <ErrMsg msg={errors.name} />
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-semibold mb-1.5" style={{ color: "#4a6741" }}>Email</label>
              <InputRow
                id="email"
                name="email"
                autoComplete="email"
                icon={Mail}
                type="email"
                placeholder="nama@email.com"
                value={form.email}
                onChange={set("email")}
                hasError={!!errors.email}
              />
              <ErrMsg msg={errors.email} />
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-semibold mb-1.5" style={{ color: "#4a6741" }}>Password</label>
              <InputRow
                id="password"
                name="password"
                autoComplete="new-password"
                icon={Lock}
                type={showPass ? "text" : "password"}
                placeholder="Min. 8 karakter"
                value={form.password}
                onChange={set("password")}
                hasError={!!errors.password}
                rightSlot={
                  <button type="button" onClick={() => setShowPass(!showPass)}
                    className="flex-shrink-0 p-1" style={{ color: "#7a9c70" }}>
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                }
              />
              {/* Password strength meter */}
              <div className={`mt-2 transition-all duration-200 ${form.password ? "opacity-100" : "hidden"}`}>
                <div className="flex gap-1">
                  {[1, 2, 3, 4].map(i => (
                    <div key={i} className="flex-1 h-1 rounded-full transition-all duration-300"
                      style={{ background: score >= i ? strengthColor[score] : "rgba(76,175,47,0.15)" }} />
                  ))}
                </div>
                {form.password && (
                  <p className="text-xs mt-1" style={{ color: strengthColor[score] }}>
                    Kekuatan: {strengthLabel[score]}
                  </p>
                )}
              </div>
              <ErrMsg msg={errors.password} />
            </div>

            {/* Konfirmasi password */}
            <div>
              <label className="block text-sm font-semibold mb-1.5" style={{ color: "#4a6741" }}>Konfirmasi Password</label>
              <InputRow
                id="confirm"
                name="confirm"
                autoComplete="new-password"
                icon={Lock}
                type="password"
                placeholder="Ulangi password"
                value={form.confirm}
                onChange={set("confirm")}
                hasError={!!errors.confirm}
                rightSlot={form.confirm ? (
                  form.password === form.confirm
                    ? <CheckCircle2 className="w-4 h-4 flex-shrink-0" style={{ color: "#4CAF2F" }} />
                    : <XCircle className="w-4 h-4 flex-shrink-0" style={{ color: "#F44336" }} />
                ) : undefined}
              />
              <ErrMsg msg={errors.confirm} />
            </div>

            {/* Terms checkbox */}
            <label className="flex items-start gap-3 cursor-pointer">
              <div
                className={`w-5 h-5 rounded-md border-2 flex items-center justify-center flex-shrink-0 mt-0.5 transition-all ${form.agree ? "border-green-500" : "border-gray-300"}`}
                style={{ background: form.agree ? "#4CAF2F" : "transparent" }}
                onClick={() => setForm(f => ({ ...f, agree: !f.agree }))}>
                {form.agree && <span className="text-white text-xs">✓</span>}
              </div>
              <span className="text-sm" style={{ color: "#7a9c70" }}>
                Saya menyetujui{" "}
                <span className="font-semibold" style={{ color: "#4CAF2F" }}>Syarat & Ketentuan</span>{" "}
                serta{" "}
                <span className="font-semibold" style={{ color: "#4CAF2F" }}>Kebijakan Privasi</span> HydroSmart.
              </span>
            </label>
            <ErrMsg msg={errors.agree} />

            {/* Submit */}
            <button
              type="submit"
              disabled={loading || !!successMsg}
              className="btn-hydro w-full flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed">
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Mendaftarkan ke Server...</span>
                </>
              ) : successMsg ? (
                <>
                  <CheckCircle2 className="w-5 h-5 text-white" />
                  <span>Berhasil Terdaftar!</span>
                </>
              ) : (
                <>
                  <span>Buat Akun</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <p className="text-center text-sm mt-4" style={{ color: "#7a9c70" }}>
            Sudah punya akun?{" "}
            <Link href="/login" className="font-semibold" style={{ color: "#4CAF2F" }}>Masuk di sini</Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
