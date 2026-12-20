"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Eye, EyeOff, Lock, LogIn, Mail } from "lucide-react";

export function AdminLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        setError(
          data?.error ??
            "Credenciales inválidas. Verifica tu correo y contraseña."
        );
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Error de conexión. Intenta nuevamente.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-8 space-y-5">
      {error ? (
        <div className="flex items-start gap-2 rounded-[10px] border border-rose-400/40 bg-rose-950/60 px-3.5 py-2.5 text-xs text-rose-200 backdrop-blur-sm">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      ) : null}

      <div>
        <label
          htmlFor="admin-email"
          className="mb-2 flex items-center gap-2 text-[14px] font-medium text-white"
        >
          <Mail className="h-4 w-4 text-white/95" strokeWidth={1.8} />
          <span>Correo administrativo</span>
        </label>
        <input
          id="admin-email"
          type="email"
          autoComplete="username"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="admin@tudominio.com"
          className="h-[48px] w-full rounded-[10px] border border-slate-400/35 bg-[#162332]/80 px-4 text-[15px] text-white outline-none transition placeholder:text-slate-400/90 focus:border-sky-400/70 focus:ring-2 focus:ring-sky-400/20"
        />
      </div>

      <div>
        <label
          htmlFor="admin-password"
          className="mb-2 flex items-center gap-2 text-[14px] font-medium text-white"
        >
          <Lock className="h-4 w-4 text-white/95" strokeWidth={1.8} />
          <span>Contraseña</span>
        </label>
        <div className="relative">
          <input
            id="admin-password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••••"
            className="h-[48px] w-full rounded-[10px] border border-slate-400/35 bg-[#162332]/80 pl-4 pr-11 text-[15px] tracking-wider text-white outline-none transition placeholder:tracking-[0.2em] placeholder:text-slate-300/90 focus:border-sky-400/70 focus:ring-2 focus:ring-sky-400/20"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Ocultar contraseña" : "Ver contraseña"}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-200 transition hover:text-white"
          >
            {showPassword ? (
              <Eye className="h-5 w-5" strokeWidth={1.8} />
            ) : (
              <EyeOff className="h-5 w-5" strokeWidth={1.8} />
            )}
          </button>
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="mt-7 flex h-[50px] w-full items-center justify-center gap-2.5 rounded-[10px] border border-[#f8df9c]/50 bg-gradient-to-b from-[#f8df9c] via-[#e2af56] to-[#be8632] px-4 text-[16px] font-semibold text-[#111111] shadow-[0_0_24px_rgba(226,175,86,0.3),inset_0_1px_0_rgba(255,250,230,0.8)] transition hover:brightness-105 active:brightness-95 disabled:opacity-60"
      >
        <LogIn className="h-5 w-5 text-[#111111]" strokeWidth={2.2} />
        <span>{loading ? "Verificando..." : "Ingresar al panel"}</span>
      </button>
    </form>
  );
}
