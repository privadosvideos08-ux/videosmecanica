"use client";

import { useState } from "react";
import { AlertCircle, CheckCircle2, Save } from "lucide-react";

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
    <form onSubmit={handleSubmit} className="space-y-3">
      <div>
        <label
          htmlFor="whatsapp-number"
          className="block text-sm font-medium text-slate-800"
        >
          Número de WhatsApp (con código de país)
        </label>
        <p className="mt-0.5 text-xs text-slate-500">
          Ejemplo: +593999999999 o +51999999999.
        </p>
        <input
          id="whatsapp-number"
          type="tel"
          inputMode="tel"
          required
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="+593999999999"
          className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
        />
      </div>

      {message ? (
        <div
          className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs ${
            message.type === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border-rose-200 bg-rose-50 text-rose-700"
          }`}
        >
          {message.type === "ok" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{message.text}</span>
        </div>
      ) : null}

      <button
        type="submit"
        disabled={saving}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
      >
        <Save className="h-4 w-4" />
        {saving ? "Guardando..." : "Guardar WhatsApp"}
      </button>
    </form>
  );
}
