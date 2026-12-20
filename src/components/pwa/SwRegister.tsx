"use client";

import { useEffect } from "react";

export function SwRegister() {
  useEffect(() => {
    if (typeof window === "undefined") return;

    // Salvaguarda adicional: nunca registrar Service Worker en rutas administrativas
    if (window.location.pathname.startsWith("/admin")) {
      return;
    }

    if ("serviceWorker" in navigator && window.isSecureContext) {
      navigator.serviceWorker
        .register("/sw.js", { scope: "/", updateViaCache: "none" })
        .catch(() => {
          // Silenciar en navegadores que no soportan Service Worker
        });
    }
  }, []);

  return null;
}
