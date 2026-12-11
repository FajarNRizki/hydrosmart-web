"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Leaf } from "lucide-react";

export default function SplashPage() {
  const router = useRouter();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Animate progress bar
    const timer = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          clearInterval(timer);
          return 100;
        }
        return p + 2;
      });
    }, 30);

    // Check auth mock — always redirect to login for demo
    const timeout = setTimeout(() => {
      const isLoggedIn = localStorage.getItem("hydrosmart_user");
      router.replace(isLoggedIn ? "/dashboard" : "/login");
    }, 2200);

    return () => { clearInterval(timer); clearTimeout(timeout); };
  }, [router]);

  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center overflow-hidden"
      style={{ background: "linear-gradient(135deg, #0f3212 0%, #1f5c23 50%, #2E7D32 100%)" }}>
      
      {/* Decorative blobs */}
      <div className="absolute top-0 right-0 w-80 h-80 rounded-full opacity-10"
        style={{ background: "radial-gradient(circle, #4CAF2F, transparent)", transform: "translate(40%, -40%)" }} />
      <div className="absolute bottom-0 left-0 w-96 h-96 rounded-full opacity-10"
        style={{ background: "radial-gradient(circle, #82E0AA, transparent)", transform: "translate(-40%, 40%)" }} />
      
      {/* Floating orbs decoration */}
      {[...Array(6)].map((_, i) => (
        <motion.div key={i}
          className="absolute rounded-full opacity-15"
          style={{
            width: 8 + (i % 3) * 4,
            height: 8 + (i % 3) * 4,
            background: "#82E0AA",
            left: `${15 + i * 14}vw`,
          }}
          initial={{ y: "110vh", rotate: 0 }}
          animate={{ y: "-10vh", rotate: 360 }}
          transition={{ duration: 6 + i, repeat: Infinity, delay: i * 0.8, ease: "linear" }} />
      ))}

      {/* Logo */}
      <motion.div className="flex flex-col items-center z-10"
        initial={{ opacity: 0, scale: 0.7, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.34, 1.56, 0.64, 1] }}>
        
        {/* Icon container */}
        <motion.div
          className="w-28 h-28 rounded-3xl flex items-center justify-center mb-5 relative"
          style={{ background: "linear-gradient(135deg, #4CAF2F, #1f5c23)", boxShadow: "0 8px 40px rgba(76,175,47,0.5)" }}
          animate={{ boxShadow: ["0 8px 40px rgba(76,175,47,0.4)", "0 8px 60px rgba(76,175,47,0.8)", "0 8px 40px rgba(76,175,47,0.4)"] }}
          transition={{ duration: 2, repeat: Infinity }}>
          <Leaf className="w-14 h-14 text-white" />
          
          {/* Ring effect */}
          <motion.div className="absolute inset-0 rounded-3xl border-2 border-green-400/40"
            animate={{ scale: [1, 1.15, 1], opacity: [0.6, 0, 0.6] }}
            transition={{ duration: 2, repeat: Infinity }} />
        </motion.div>

        {/* Text */}
        <motion.h1
          className="text-5xl font-black text-white mb-1 tracking-tight"
          style={{ fontFamily: "'Outfit', sans-serif" }}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}>
          Hydro<span style={{ color: "#82E0AA" }}>Smart</span>
        </motion.h1>

        <motion.p className="text-green-300/80 text-sm font-medium tracking-widest uppercase"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}>
          IoT Hydroponic Control
        </motion.p>
      </motion.div>

      {/* Tagline */}
      <motion.p className="text-green-200/60 text-base mt-8 text-center px-8 z-10"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}>
        Monitoring & Kontrol Hidroponik DFT
        <br />
        <span className="text-sm opacity-70">Berbasis IoT · AI Vision · Fuzzy Logic</span>
      </motion.p>

      {/* Loading bar */}
      <motion.div className="absolute bottom-16 w-64 z-10"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}>
        <div className="flex items-center justify-between mb-2">
          <span className="text-green-300/60 text-xs">Memuat sistem...</span>
          <span className="text-green-300/60 text-xs font-mono">{progress}%</span>
        </div>
        <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
          <motion.div className="h-full rounded-full"
            style={{ background: "linear-gradient(90deg, #4CAF2F, #82E0AA)", width: `${progress}%` }}
            transition={{ ease: "linear" }} />
        </div>
      </motion.div>

      {/* Version */}
      <p className="absolute bottom-6 text-green-300/30 text-xs z-10">v1.0.0 — HydroSmart 2026</p>
    </div>
  );
}
