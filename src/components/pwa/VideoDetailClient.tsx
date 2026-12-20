"use client";

import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Lock,
  Phone,
  RefreshCw,
  Send,
  XCircle,
} from "lucide-react";
import type { UserVideoAccessState } from "@/lib/video-access";
import { AccessBadge } from "./AccessBadge";

interface VideoDetailClientProps {
  video: {
    id: string;
    title: string;
    description: string;
    thumbnailUrl: string | null;
    mimeType: string;
  };
  initialState: UserVideoAccessState;
  initialWhatsappNumber: string | null;
}

export function VideoDetailClient({
  video,
  initialState,
  initialWhatsappNumber,
}: VideoDetailClientProps) {
  const [accessState, setAccessState] =
    useState<UserVideoAccessState>(initialState);
  const [hasWhatsapp, setHasWhatsapp] = useState(
    Boolean(initialWhatsappNumber)
  );
  const [showWhatsappStep, setShowWhatsappStep] = useState(false);
  const [whatsappInput, setWhatsappInput] = useState(
    initialWhatsappNumber ?? ""
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [playerError, setPlayerError] = useState(false);

  async function submitAccessRequest(whatsappToSave?: string) {
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/access-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          videoId: video.id,
          ...(whatsappToSave ? { whatsappNumber: whatsappToSave } : {}),
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        if (res.status === 409) {
          setAccessState("PENDIENTE");
        }
        setError(data?.error ?? "No se pudo enviar la solicitud.");
        return;
      }

      if (whatsappToSave) {
        setHasWhatsapp(true);
        setShowWhatsappStep(false);
      }
      setAccessState("PENDIENTE");
    } catch {
      setError("Error de conexión. Intenta nuevamente.");
    } finally {
      setSubmitting(false);
    }
  }

  function handleRequestClick() {
    setError(null);
    if (!hasWhatsapp) {
      setShowWhatsappStep(true);
      return;
    }
    void submitAccessRequest();
  }

  function handleWhatsappSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!whatsappInput.trim()) {
      setError("Ingresa tu número de WhatsApp con código de país.");
      return;
    }
    void submitAccessRequest(whatsappInput.trim());
  }

  return (
    <div className="space-y-5">
      {/* Área visual / Reproductor */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 shadow-sm">
        {accessState === "APROBADA" ? (
          playerError ? (
            <div className="flex aspect-video flex-col items-center justify-center gap-2 px-6 text-center text-white">
              <AlertCircle className="h-8 w-8 text-amber-400" />
              <p className="text-sm font-medium">
                El reproductor privado aún no está disponible.
              </p>
              <p className="text-xs text-slate-300">
                La integración y prueba técnica con Google Drive se habilita en
                la Fase 5.
              </p>
            </div>
          ) : (
            <video
              controls
              playsInline
              preload="metadata"
              controlsList="nodownload noplaybackrate"
              disablePictureInPicture
              onContextMenu={(e) => e.preventDefault()}
              onError={() => setPlayerError(true)}
              poster={video.thumbnailUrl ?? undefined}
              className="aspect-video w-full bg-black object-contain"
            >
              <source
                src={`/api/videos/${video.id}/stream`}
                type={video.mimeType || "video/mp4"}
              />
              Tu navegador no soporta la reproducción de este video.
            </video>
          )
        ) : (
          <div className="relative flex aspect-video items-center justify-center bg-slate-900">
            {video.thumbnailUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={video.thumbnailUrl}
                alt={video.title}
                className="h-full w-full object-cover opacity-45"
              />
            ) : null}
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-slate-950/55 px-6 text-center text-white">
              {accessState === "PENDIENTE" ? (
                <Clock className="h-9 w-9 text-amber-400" />
              ) : accessState === "RECHAZADA" ? (
                <XCircle className="h-9 w-9 text-rose-400" />
              ) : (
                <Lock className="h-9 w-9 text-slate-200" />
              )}
              <p className="text-sm font-medium">
                {accessState === "PENDIENTE"
                  ? "Tu solicitud está pendiente de revisión"
                  : accessState === "RECHAZADA"
                    ? "Solicitud rechazada"
                    : "Video protegido"}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Información del video */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <AccessBadge state={accessState} />
        </div>
        <h1 className="mt-3 text-xl font-bold text-slate-900">{video.title}</h1>
        {video.description ? (
          <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600">
            {video.description}
          </p>
        ) : null}

        {error ? (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        ) : null}

        {/* Acciones según estado */}
        <div className="mt-5">
          {accessState === "APROBADA" ? (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>Tienes autorización activa para reproducir este video.</span>
            </div>
          ) : accessState === "PENDIENTE" ? (
            <div className="space-y-3">
              <button
                type="button"
                disabled
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-100 px-4 py-3 text-sm font-semibold text-amber-800 opacity-90"
              >
                <Clock className="h-4 w-4" />
                Solicitud pendiente
              </button>
              <p className="text-center text-xs text-slate-500">
                El administrador revisará tu solicitud desde el panel. No es
                necesario enviarla de nuevo.
              </p>
            </div>
          ) : showWhatsappStep ? (
            <form
              onSubmit={handleWhatsappSubmit}
              className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4"
            >
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                <Phone className="h-4 w-4 text-blue-600" />
                Tu número de WhatsApp
              </div>
              <p className="text-xs text-slate-600">
                Solo lo pedimos una vez para que el administrador pueda avisarte
                cuando tu acceso sea aprobado.
              </p>
              <input
                type="tel"
                inputMode="tel"
                required
                placeholder="+593999999999"
                value={whatsappInput}
                onChange={(e) => setWhatsappInput(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowWhatsappStep(false);
                    setError(null);
                  }}
                  className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  <Send className="h-4 w-4" />
                  {submitting ? "Enviando..." : "Enviar solicitud"}
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-3">
              {accessState === "RECHAZADA" ? (
                <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
                  Tu solicitud anterior fue rechazada. Puedes volver a solicitar
                  autorización si lo necesitas.
                </p>
              ) : null}
              <button
                type="button"
                disabled={submitting}
                onClick={handleRequestClick}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 disabled:opacity-60"
              >
                {accessState === "RECHAZADA" ? (
                  <RefreshCw className="h-4 w-4" />
                ) : (
                  <Lock className="h-4 w-4" />
                )}
                {submitting
                  ? "Enviando solicitud..."
                  : accessState === "RECHAZADA"
                    ? "Volver a solicitar autorización"
                    : "Solicitar autorización"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
