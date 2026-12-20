"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Lock,
  Phone,
  RefreshCw,
  Send,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import type { UserVideoAccessState } from "@/lib/video-access";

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
  viewerName: string;
  viewerEmail: string;
}

const WATERMARK_POSITIONS = [
  "top-4 left-4",
  "top-4 right-4",
  "bottom-16 left-4",
  "bottom-16 right-4",
  "top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2",
];

function StatusBadge({ state }: { state: UserVideoAccessState }) {
  if (state === "APROBADA") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e6f9ef] px-3 py-1 text-[12.5px] font-semibold text-[#059669]">
        <CheckCircle2 className="h-4 w-4 fill-[#10b981] text-white" />
        Autorizado
      </span>
    );
  }
  if (state === "PENDIENTE") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-[12.5px] font-semibold text-amber-700">
        <Clock className="h-3.5 w-3.5" />
        Solicitud pendiente
      </span>
    );
  }
  if (state === "RECHAZADA") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-[12.5px] font-semibold text-rose-700">
        <XCircle className="h-3.5 w-3.5" />
        Solicitud rechazada
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-[12.5px] font-semibold text-slate-700">
      <Lock className="h-3.5 w-3.5" />
      Requiere autorización
    </span>
  );
}

export function VideoDetailClient({
  video,
  initialState,
  initialWhatsappNumber,
  viewerName,
  viewerEmail,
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
  const [isObscured, setIsObscured] = useState(false);
  const [wmIndex, setWmIndex] = useState(0);
  const [coverFailed, setCoverFailed] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const posterSrc =
    video.thumbnailUrl || `/api/videos/${video.id}/thumbnail`;

  // Marca de agua dinámica que cambia de posición cada 6 segundos
  useEffect(() => {
    if (accessState !== "APROBADA") return;
    const interval = setInterval(() => {
      setWmIndex((prev) => (prev + 1) % WATERMARK_POSITIONS.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [accessState]);

  // Pausa y desenfoque automático al cambiar de pestaña, minimizar o pulsar atajos de captura/descarga
  useEffect(() => {
    if (accessState !== "APROBADA") return;

    function pauseAndObscure() {
      videoRef.current?.pause();
      setIsObscured(true);
    }

    function handleVisibilityChange() {
      if (document.hidden) {
        pauseAndObscure();
      } else {
        setIsObscured(false);
      }
    }

    function handleBlur() {
      pauseAndObscure();
    }

    function handleFocus() {
      setIsObscured(false);
    }

    function handleKeyDown(e: KeyboardEvent) {
      const key = e.key.toLowerCase();
      if (e.key === "PrintScreen") {
        pauseAndObscure();
        setTimeout(() => setIsObscured(false), 1800);
        return;
      }
      if (
        (e.ctrlKey || e.metaKey) &&
        (key === "s" || key === "u" || key === "p")
      ) {
        e.preventDefault();
      }
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && (key === "i" || key === "s" || key === "j")) {
        e.preventDefault();
        pauseAndObscure();
        setTimeout(() => setIsObscured(false), 1200);
      }
    }

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("blur", handleBlur);
    window.addEventListener("focus", handleFocus);
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("blur", handleBlur);
      window.removeEventListener("focus", handleFocus);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [accessState]);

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
      setError("Ingresa tu número de WhatsApp.");
      return;
    }
    void submitAccessRequest(whatsappInput.trim());
  }

  const watermarkText = viewerEmail
    ? `${viewerName} • ${viewerEmail}`
    : viewerName;

  return (
    <div className="space-y-4">
      {/* Reproductor protegido / portada automática */}
      <div
        className="relative select-none overflow-hidden rounded-[22px] border border-[#0b234a]/20 bg-[#020813] shadow-[0_18px_42px_rgba(4,25,58,0.22)]"
        onContextMenu={(e) => e.preventDefault()}
        onDragStart={(e) => e.preventDefault()}
      >
        {accessState === "APROBADA" ? (
          playerError ? (
            <div className="flex aspect-video flex-col items-center justify-center gap-2 px-6 text-center text-white">
              <AlertCircle className="h-8 w-8 text-amber-400" />
              <p className="text-sm font-semibold">
                No se pudo cargar el video privado.
              </p>
              <p className="text-xs text-slate-300">
                Verifica que las credenciales de Google Drive estén configuradas
                y que el archivo esté compartido con la cuenta de servicio.
              </p>
            </div>
          ) : (
            <div className="relative">
              <video
                ref={videoRef}
                controls
                playsInline
                preload="metadata"
                controlsList="nodownload noplaybackrate noremoteplayback"
                disablePictureInPicture
                disableRemotePlayback
                onContextMenu={(e) => e.preventDefault()}
                onDragStart={(e) => e.preventDefault()}
                onError={() => setPlayerError(true)}
                poster={posterSrc}
                className={`mx-auto block max-h-[460px] w-full bg-black object-contain transition-[filter] duration-200 ${
                  isObscured ? "blur-xl" : ""
                }`}
              >
                <source
                  src={`/api/videos/${video.id}/stream`}
                  type={video.mimeType || "video/mp4"}
                />
                Tu navegador no soporta la reproducción de este video.
              </video>

              {/* Marca de agua dinámica flotante con identidad del usuario */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute z-10 rounded-lg bg-black/25 px-2.5 py-1 text-[10.5px] font-semibold tracking-wide text-white/45 backdrop-blur-[1px] transition-all duration-700 ${WATERMARK_POSITIONS[wmIndex]}`}
              >
                {watermarkText}
              </div>

              {/* Velo protector al perder foco o cambiar de pestaña */}
              {isObscured ? (
                <div
                  onClick={() => setIsObscured(false)}
                  className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-2 bg-slate-950/85 px-6 text-center text-white backdrop-blur-md"
                >
                  <ShieldCheck className="h-8 w-8 text-[#f3ca68]" />
                  <p className="text-sm font-semibold">
                    Reproducción protegida en pausa
                  </p>
                  <p className="text-xs text-slate-300">
                    Toca aquí o vuelve a la ventana para continuar.
                  </p>
                </div>
              ) : null}
            </div>
          )
        ) : (
          <div className="relative flex aspect-video items-center justify-center bg-gradient-to-br from-[#04142c] to-[#0a2f64]">
            {!coverFailed ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={posterSrc}
                alt={video.title}
                onError={() => setCoverFailed(true)}
                className="h-full w-full object-cover opacity-55"
              />
            ) : null}
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 bg-slate-950/50 px-6 text-center text-white backdrop-blur-[1px]">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/20 bg-white/10 shadow-lg">
                {accessState === "PENDIENTE" ? (
                  <Clock className="h-7 w-7 text-amber-300" />
                ) : accessState === "RECHAZADA" ? (
                  <XCircle className="h-7 w-7 text-rose-300" />
                ) : (
                  <Lock className="h-7 w-7 text-sky-200" />
                )}
              </div>
              <p className="text-sm font-semibold tracking-tight">
                {accessState === "PENDIENTE"
                  ? "Solicitud pendiente de revisión"
                  : accessState === "RECHAZADA"
                    ? "Solicitud rechazada"
                    : "Video protegido"}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Tarjeta de detalles y estado */}
      <div className="rounded-[22px] border border-slate-100 bg-white p-5 shadow-[0_12px_32px_rgba(4,25,58,0.07)]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <StatusBadge state={accessState} />
          <span className="inline-flex items-center gap-1 text-[11.5px] font-medium text-slate-400">
            <ShieldCheck className="h-3.5 w-3.5" />
            Contenido protegido
          </span>
        </div>

        <h1 className="mt-4 text-[24px] font-extrabold leading-tight tracking-[-0.025em] text-[#07152c] first-letter:uppercase">
          {video.title}
        </h1>

        {video.description ? (
          <div className="mt-3">
            <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-slate-400">
              Descripción
            </p>
            <p className="mt-1 whitespace-pre-line text-[14.5px] leading-[1.6] text-slate-600 first-letter:uppercase">
              {video.description}
            </p>
          </div>
        ) : null}

        <div className="my-4 h-[1px] w-full bg-slate-100" />

        {error ? (
          <div className="mb-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        ) : null}

        {/* Estado / acción */}
        {accessState === "APROBADA" ? (
          <div className="flex items-center gap-3 rounded-2xl border border-emerald-200/75 bg-gradient-to-r from-[#ecfdf5] to-[#f4fef9] px-4 py-3.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#10b981] text-white shadow-sm">
              <CheckCircle2 className="h-5 w-5" strokeWidth={2.2} />
            </span>
            <div className="min-w-0">
              <p className="text-[13.5px] font-bold text-[#065f46]">
                Acceso activo
              </p>
              <p className="text-[12.5px] leading-snug text-[#047857]/90">
                Visualización privada identificada con tu cuenta.
              </p>
            </div>
          </div>
        ) : accessState === "PENDIENTE" ? (
          <div className="flex items-center gap-3 rounded-2xl border border-amber-200/80 bg-amber-50/80 px-4 py-3.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-white shadow-sm">
              <Clock className="h-5 w-5" strokeWidth={2.1} />
            </span>
            <div className="min-w-0">
              <p className="text-[13.5px] font-bold text-amber-900">
                Solicitud pendiente
              </p>
              <p className="text-[12.5px] leading-snug text-amber-800/85">
                El administrador revisará tu solicitud. No es necesario enviarla
                de nuevo.
              </p>
            </div>
          </div>
        ) : showWhatsappStep ? (
          <form
            onSubmit={handleWhatsappSubmit}
            className="space-y-3 rounded-2xl border border-blue-100 bg-[#f4f8fd] p-4"
          >
            <div className="flex items-center gap-2 text-[14px] font-bold text-[#07152c]">
              <Phone className="h-4 w-4 text-[#0b5ed7]" />
              Tu número de WhatsApp
            </div>
            <p className="text-[12.5px] leading-relaxed text-slate-600">
              Solo lo pedimos una vez para que el administrador pueda avisarte
              cuando tu acceso sea aprobado.
            </p>
            <input
              type="tel"
              inputMode="tel"
              required
              placeholder="0997985449 o +593997985449"
              value={whatsappInput}
              onChange={(e) => setWhatsappInput(e.target.value)}
              className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowWhatsappStep(false);
                  setError(null);
                }}
                className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#041d46] to-[#083e87] px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:brightness-110 disabled:opacity-60"
              >
                <Send className="h-4 w-4" />
                {submitting ? "Enviando..." : "Enviar solicitud"}
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-3">
            {accessState === "RECHAZADA" ? (
              <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-[12.5px] text-rose-700">
                Tu solicitud anterior fue rechazada. Puedes volver a solicitar
                autorización si lo necesitas.
              </p>
            ) : null}
            <button
              type="button"
              disabled={submitting}
              onClick={handleRequestClick}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#041d46] to-[#083e87] px-4 text-[14.5px] font-semibold text-white shadow-[0_8px_22px_rgba(4,29,70,0.28)] transition hover:brightness-110 disabled:opacity-60"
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
  );
}
