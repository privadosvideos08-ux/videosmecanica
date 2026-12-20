"use client";

import { useEffect, useState } from "react";
import { Download, Smartphone, X } from "lucide-react";
import { usePwaInstall } from "./PwaInstallProvider";

const BANNER_DISMISSED_KEY = "pwa_install_banner_dismissed_session";

interface InstallAppButtonProps {
  variant: "menu" | "profile" | "banner";
  onAfterClick?: () => void;
}

export function InstallAppButton({
  variant,
  onAfterClick,
}: InstallAppButtonProps) {
  const { isInstalled, isInAppBrowser, triggerInstall } = usePwaInstall();
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (variant === "banner") {
      try {
        // sessionStorage únicamente: si el usuario desinstala o reabre el navegador, vuelve a mostrarse
        setBannerDismissed(sessionStorage.getItem(BANNER_DISMISSED_KEY) === "1");
      } catch {
        setBannerDismissed(false);
      }
    }
  }, [variant]);

  if (!mounted || isInstalled) {
    return null;
  }

  function handleClick() {
    onAfterClick?.();
    void triggerInstall();
  }

  function handleDismissBanner() {
    setBannerDismissed(true);
    try {
      sessionStorage.setItem(BANNER_DISMISSED_KEY, "1");
    } catch {
      // ignorar si sessionStorage está restringido
    }
  }

  if (variant === "menu") {
    return (
      <button
        type="button"
        role="menuitem"
        onClick={handleClick}
        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-[13.5px] font-medium text-[#0b4bb3] transition hover:bg-blue-50"
      >
        <Download className="h-4 w-4" />
        <span>Instalar app</span>
      </button>
    );
  }

  if (variant === "profile") {
    return (
      <button
        type="button"
        onClick={handleClick}
        className="flex w-full items-center justify-between gap-3 rounded-[20px] border border-blue-200/80 bg-gradient-to-r from-[#eef5ff] to-white px-4 py-3.5 text-left shadow-[0_8px_22px_rgba(4,25,58,0.06)] transition hover:border-blue-300"
      >
        <span className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#041d46] to-[#083e87] text-white shadow-sm">
            <Smartphone className="h-5 w-5" />
          </span>
          <span>
            <span className="block text-[14px] font-bold text-[#07152c]">
              Instalar aplicación
            </span>
            <span className="block text-[12px] text-slate-500">
              {isInAppBrowser
                ? "Ábrela en Chrome o Safari para instalarla"
                : "Agrégala a la pantalla de inicio de tu celular"}
            </span>
          </span>
        </span>
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0b5ed7] text-white">
          <Download className="h-4 w-4" />
        </span>
      </button>
    );
  }

  if (bannerDismissed) {
    return null;
  }

  return (
    <div className="flex items-center gap-3 rounded-2xl border border-blue-200/80 bg-gradient-to-r from-[#eef5ff] via-white to-[#eef5ff] px-3.5 py-2.5 shadow-[0_6px_18px_rgba(4,25,58,0.06)]">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#041d46] to-[#083e87] text-white">
        <Smartphone className="h-4 w-4" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px] font-bold text-[#07152c]">
          Instala Videos Privados
        </p>
        <p className="truncate text-[11.5px] text-slate-500">
          {isInAppBrowser
            ? "Abre en Chrome/Safari para instalar"
            : "Acceso rápido desde tu celular"}
        </p>
      </div>
      <button
        type="button"
        onClick={handleClick}
        className="shrink-0 rounded-xl bg-gradient-to-r from-[#041d46] to-[#083e87] px-3 py-1.5 text-[12px] font-semibold text-white shadow-sm hover:brightness-110"
      >
        Instalar
      </button>
      <button
        type="button"
        onClick={handleDismissBanner}
        aria-label="Cerrar aviso de instalación"
        className="shrink-0 rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
