"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  Download,
  ExternalLink,
  MoreVertical,
  PlusSquare,
  Share,
  Smartphone,
  X,
} from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

interface PwaInstallContextValue {
  /** True solo cuando la app está corriendo actualmente como PWA instalada (en vivo, nunca cacheado). */
  isInstalled: boolean;
  /** True cuando el dispositivo es iPhone/iPad (incluyendo iPadOS desktop UA). */
  isIos: boolean;
  /** True cuando se abrió dentro del navegador interno de WhatsApp/Instagram/Facebook/etc. */
  isInAppBrowser: boolean;
  /** True cuando el navegador disparó beforeinstallprompt y permite instalación nativa en 1 clic. */
  canPromptInstall: boolean;
  /** Dispara el prompt nativo si existe, o abre la hoja de instrucciones exacta según navegador. */
  triggerInstall: () => Promise<void>;
}

const PwaInstallContext = createContext<PwaInstallContextValue | null>(null);

function detectStandalone(): boolean {
  if (typeof window === "undefined") return false;
  const mediaStandalone = window.matchMedia?.(
    "(display-mode: standalone)"
  )?.matches;
  const iosStandalone =
    (window.navigator as Navigator & { standalone?: boolean }).standalone ===
    true;
  return Boolean(mediaStandalone || iosStandalone);
}

function detectIos(): boolean {
  if (typeof window === "undefined") return false;
  const ua = window.navigator.userAgent || "";
  const isIosDevice = /iPhone|iPad|iPod/i.test(ua);
  const isIpadOs =
    window.navigator.platform === "MacIntel" &&
    window.navigator.maxTouchPoints > 1;
  return isIosDevice || isIpadOs;
}

function detectInAppBrowser(): boolean {
  if (typeof window === "undefined") return false;
  const ua = window.navigator.userAgent || "";
  return /FBAN|FBAV|Instagram|WhatsApp|Line\/|MicroMessenger|wv\)/i.test(ua);
}

export function PwaInstallProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIos, setIsIos] = useState(false);
  const [isInAppBrowser, setIsInAppBrowser] = useState(false);
  const [isBrave, setIsBrave] = useState(false);
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    setIsInstalled(detectStandalone());
    setIsIos(detectIos());
    setIsInAppBrowser(detectInAppBrowser());

    const nav = window.navigator as Navigator & {
      brave?: { isBrave?: () => Promise<boolean> };
    };
    if (nav.brave?.isBrave) {
      nav.brave
        .isBrave()
        .then((res) => setIsBrave(Boolean(res)))
        .catch(() => setIsBrave(false));
    }

    const mql = window.matchMedia?.("(display-mode: standalone)");
    const handleDisplayChange = () => {
      setIsInstalled(detectStandalone());
    };

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      // Solo guardar si no estamos en modo standalone
      if (!detectStandalone()) {
        setDeferredPrompt(e as BeforeInstallPromptEvent);
      }
    };

    const handleAppInstalled = () => {
      // Estado en vivo únicamente — nunca se persiste en localStorage
      setIsInstalled(true);
      setDeferredPrompt(null);
      setShowGuide(false);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);
    mql?.addEventListener?.("change", handleDisplayChange);

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt
      );
      window.removeEventListener("appinstalled", handleAppInstalled);
      mql?.removeEventListener?.("change", handleDisplayChange);
    };
  }, []);

  const triggerInstall = useCallback(async () => {
    if (detectStandalone()) {
      setIsInstalled(true);
      return;
    }

    if (deferredPrompt && !isInAppBrowser) {
      try {
        await deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        if (choice.outcome === "accepted") {
          setIsInstalled(true);
        }
      } catch {
        setShowGuide(true);
      } finally {
        // El evento beforeinstallprompt solo puede usarse una vez
        setDeferredPrompt(null);
      }
      return;
    }

    setShowGuide(true);
  }, [deferredPrompt, isInAppBrowser]);

  return (
    <PwaInstallContext.Provider
      value={{
        isInstalled,
        isIos,
        isInAppBrowser,
        canPromptInstall: Boolean(deferredPrompt),
        triggerInstall,
      }}
    >
      {children}

      {/* Hoja/modal de instrucciones cuando no hay prompt nativo */}
      {showGuide ? (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-4 backdrop-blur-[2px] sm:items-center"
          onClick={() => setShowGuide(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
        >
          <div
            className="w-full max-w-sm rounded-[24px] bg-white p-6 shadow-[0_24px_64px_rgba(2,12,32,0.35)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#041d46] to-[#083e87] text-white shadow-sm">
                  <Smartphone className="h-5 w-5" />
                </span>
                <div>
                  <h2
                    id="pwa-guide-title"
                    className="text-[17px] font-bold leading-tight text-[#07152c]"
                  >
                    Instalar Videos Privados
                  </h2>
                  <p className="text-[12px] text-slate-500">
                    Acceso directo en tu pantalla de inicio
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Cerrar instrucciones"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {isInAppBrowser ? (
              <div className="mt-5 space-y-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-[13px] leading-relaxed text-amber-900">
                <p className="flex items-center gap-2 font-semibold">
                  <ExternalLink className="h-4 w-4 shrink-0" />
                  Abriste el enlace desde una app interna
                </p>
                <p>
                  Los navegadores internos (como WhatsApp o Instagram) no
                  permiten instalar apps. Toca el menú del navegador y elige{" "}
                  <strong>Abrir en {isIos ? "Safari" : "Chrome"}</strong> para
                  instalarla correctamente.
                </p>
              </div>
            ) : isIos ? (
              <ol className="mt-5 space-y-3 text-[13.5px] text-slate-700">
                <li className="flex items-center gap-3 rounded-2xl bg-[#f4f8fd] p-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#0b5ed7] text-white">
                    <Share className="h-4 w-4" />
                  </span>
                  <span>
                    Toca el ícono <strong>Compartir</strong> en la barra de
                    Safari.
                  </span>
                </li>
                <li className="flex items-center gap-3 rounded-2xl bg-[#f4f8fd] p-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#0b5ed7] text-white">
                    <PlusSquare className="h-4 w-4" />
                  </span>
                  <span>
                    Desliza y selecciona{" "}
                    <strong>Agregar a pantalla de inicio</strong>.
                  </span>
                </li>
                <li className="flex items-center gap-3 rounded-2xl bg-[#f4f8fd] p-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#10b981] text-white">
                    <Download className="h-4 w-4" />
                  </span>
                  <span>
                    Pulsa <strong>Agregar</strong> arriba a la derecha.
                  </span>
                </li>
              </ol>
            ) : (
              <div className="mt-5 space-y-3">
                <ol className="space-y-3 text-[13.5px] text-slate-700">
                  <li className="flex items-center gap-3 rounded-2xl bg-[#f4f8fd] p-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#0b5ed7] text-white">
                      <MoreVertical className="h-4 w-4" />
                    </span>
                    <span>
                      Toca el menú <strong>⋮</strong> de tu navegador (arriba a la
                      derecha).
                    </span>
                  </li>
                  <li className="flex items-center gap-3 rounded-2xl bg-[#f4f8fd] p-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#10b981] text-white">
                      <Download className="h-4 w-4" />
                    </span>
                    <span>
                      Elige <strong>Instalar app</strong> o{" "}
                      <strong>Agregar a la pantalla principal</strong>.
                    </span>
                  </li>
                </ol>

                {isBrave ? (
                  <p className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-[12px] leading-relaxed text-amber-900">
                    Estás en <strong>Brave</strong>. En Android, Brave suele
                    crear un acceso directo con el ícono del navegador. Para
                    instalarla como <strong>app completa sin insignia</strong>,
                    ábrela en <strong>Google Chrome</strong>.
                  </p>
                ) : null}
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 flex h-11 w-full items-center justify-center rounded-xl bg-gradient-to-r from-[#041d46] to-[#083e87] text-sm font-semibold text-white hover:brightness-110"
            >
              Entendido
            </button>
          </div>
        </div>
      ) : null}
    </PwaInstallContext.Provider>
  );
}

export function usePwaInstall() {
  const ctx = useContext(PwaInstallContext);
  if (!ctx) {
    throw new Error(
      "usePwaInstall debe utilizarse dentro de <PwaInstallProvider>."
    );
  }
  return ctx;
}
