"use client";

import { useState } from "react";
import { AlertCircle, CheckCircle2, Phone, Save } from "lucide-react";

export function WhatsappProfileForm({
  initialValue,
}: {
  initialValue: string | null;
}) {
  const [value, setValue] = useState(initialValue ?? "");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{
    type: "ok" | "error";
    text: string;
  } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch("/api/me/whatsapp", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ whatsappNumber: value }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage({
          type: "error",
          text: data?.error ?? "No se pudo guardar el número.",
        });
        return;
      }
      setValue(data.user.whatsappNumber ?? value);
      setMessage({
        type: "ok",
        text: "Número de WhatsApp guardado correctamente.",
      });
    } catch {
      setMessage({
        type: "error",
        text: "Error de conexión al guardar el número.",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#e6f9ef] text-[#059669]">
          <Phone className="h-5 w-5" strokeWidth={2} />
        </span>
        <div>
          <label
            htmlFor="whatsapp-number"
            className="block text-[15px] font-bold leading-tight text-[#07152c]"
          >
            WhatsApp de contacto
          </label>
          <p className="mt-1 text-[12.5px] leading-snug text-slate-500">
            Usado por el administrador para avisarte cuando tus videos sean
            aprobados. Ejemplo: 0997985449 o +593997985449.
          </p>
        </div>
      </div>

      <input
        id="whatsapp-number"
        type="tel"
        inputMode="tel"
        required
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="0997985449 o +593997985449"
        className="h-12 w-full rounded-xl border border-slate-200 bg-[#f8fafc] px-4 text-[15px] font-medium text-[#07152c] outline-none transition placeholder:font-normal placeholder:text-slate-400 focus:border-[#0b5ed7] focus:bg-white focus:ring-2 focus:ring-blue-100"
      />

      {message ? (
        <div
          className={`flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-[12.5px] font-medium ${
            message.type === "ok"
              ? "border-emerald-200 bg-[#ecfdf5] text-[#065f46]"
              : "border-rose-200 bg-rose-50 text-rose-700"
          }`}
        >
          {message.type === "ok" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#10b981]" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{message.text}</span>
        </div>
      ) : null}

      <button
        type="submit"
        disabled={saving}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#041d46] to-[#083e87] px-4 text-[14.5px] font-semibold text-white shadow-[0_8px_22px_rgba(4,29,70,0.25)] transition hover:brightness-110 disabled:opacity-60"
      >
        <Save className="h-4 w-4" />
        <span>{saving ? "Guardando..." : "Guardar WhatsApp"}</span>
      </button>
    </form>
  );
}
