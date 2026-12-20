"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  LayoutGrid,
  Lock,
  MoreVertical,
  Search,
  XCircle,
} from "lucide-react";
import type { UserVideoAccessState } from "@/lib/video-access";
import { InstallAppButton } from "./InstallAppButton";

export interface CatalogoVideoItem {
  id: string;
  title: string;
  description: string;
  thumbnailUrl: string | null;
  accessState: UserVideoAccessState;
}

type FilterTab = "TODOS" | "AUTORIZADOS" | "PENDIENTES";

function DefaultVideoThumb() {
  return (
    <svg viewBox="0 0 64 48" className="h-11 w-14" fill="none" aria-hidden="true">
      <rect
        x="6"
        y="6"
        width="52"
        height="36"
        rx="6"
        stroke="#93b4dc"
        strokeWidth="2.6"
        fill="#0c2f5c"
      />
      <rect x="11" y="11" width="4" height="5" rx="1" fill="#93b4dc" />
      <rect x="11" y="21.5" width="4" height="5" rx="1" fill="#93b4dc" />
      <rect x="11" y="32" width="4" height="5" rx="1" fill="#93b4dc" />
      <rect x="49" y="11" width="4" height="5" rx="1" fill="#93b4dc" />
      <rect x="49" y="21.5" width="4" height="5" rx="1" fill="#93b4dc" />
      <rect x="49" y="32" width="4" height="5" rx="1" fill="#93b4dc" />
      <path d="M28 18L40 24L28 30V18Z" fill="#e2eeff" />
    </svg>
  );
}

function VideoThumbnail({
  id,
  title,
  thumbnailUrl,
}: {
  id: string;
  title: string;
  thumbnailUrl: string | null;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return <DefaultVideoThumb />;
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={thumbnailUrl || `/api/videos/${id}/thumbnail`}
      alt={title}
      onError={() => setFailed(true)}
      className="h-full w-full object-cover object-top"
    />
  );
}

function StatusPill({ state }: { state: UserVideoAccessState }) {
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
        Pendiente
      </span>
    );
  }
  if (state === "RECHAZADA") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-[12.5px] font-semibold text-rose-700">
        <XCircle className="h-3.5 w-3.5" />
        Rechazada
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-[12.5px] font-semibold text-slate-600">
      <Lock className="h-3.5 w-3.5" />
      Requiere autorización
    </span>
  );
}

export function CatalogoClient({ videos }: { videos: CatalogoVideoItem[] }) {
  const [tab, setTab] = useState<FilterTab>("TODOS");
  const [query, setQuery] = useState("");

  const authorizedCount = useMemo(
    () => videos.filter((v) => v.accessState === "APROBADA").length,
    [videos]
  );
  const pendingCount = useMemo(
    () => videos.filter((v) => v.accessState === "PENDIENTE").length,
    [videos]
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return videos.filter((v) => {
      if (tab === "AUTORIZADOS" && v.accessState !== "APROBADA") return false;
      if (tab === "PENDIENTES" && v.accessState !== "PENDIENTE") return false;
      if (!q) return true;
      return (
        v.title.toLowerCase().includes(q) ||
        v.description.toLowerCase().includes(q)
      );
    });
  }, [videos, tab, query]);

  const navTabs: Array<{
    key: FilterTab;
    label: string;
    count: number;
    Icon: typeof LayoutGrid;
  }> = [
    { key: "TODOS", label: "Todos", count: videos.length, Icon: LayoutGrid },
    {
      key: "AUTORIZADOS",
      label: "Autorizados",
      count: authorizedCount,
      Icon: Lock,
    },
    { key: "PENDIENTES", label: "Pendientes", count: pendingCount, Icon: Clock },
  ];

  return (
    <div className="space-y-4 pb-24">
      {/* Banner discreto para instalar PWA (se oculta al instalar o cerrar en esta sesión) */}
      <InstallAppButton variant="banner" />

      {/* Buscador */}
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
          aria-hidden="true"
        />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar video..."
          className="h-12 w-full rounded-2xl border border-slate-200/85 bg-white pl-10 pr-4 text-[14px] text-slate-800 shadow-[0_4px_14px_rgba(15,23,42,0.04)] outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />
      </div>

      {/* Lista de tarjetas horizontales */}
      {visible.length === 0 ? (
        <div className="rounded-[20px] border border-dashed border-slate-300 bg-white px-6 py-10 text-center">
          <p className="text-sm font-semibold text-slate-700">
            No hay videos para mostrar.
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Prueba cambiando el filtro inferior o el texto de búsqueda.
          </p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {visible.map((video) => (
            <Link
              key={video.id}
              href={`/videos/${video.id}`}
              className="group flex items-center gap-3.5 rounded-[20px] border border-slate-100 bg-white p-3.5 shadow-[0_8px_24px_rgba(15,23,42,0.06)] transition hover:border-blue-200"
            >
              <div className="relative flex h-[86px] w-[132px] shrink-0 items-center justify-center overflow-hidden rounded-[14px] bg-gradient-to-br from-[#06224a] to-[#0d4185]">
                <VideoThumbnail
                  id={video.id}
                  title={video.title}
                  thumbnailUrl={video.thumbnailUrl}
                />
              </div>

              <div className="min-w-0 flex-1">
                <h2 className="truncate text-[17px] font-bold leading-tight text-[#0b172a] first-letter:uppercase group-hover:text-blue-700">
                  {video.title}
                </h2>
                {video.description ? (
                  <p className="mt-1 line-clamp-1 text-[13px] text-slate-500 first-letter:uppercase">
                    {video.description}
                  </p>
                ) : null}
                <div className="mt-2.5">
                  <StatusPill state={video.accessState} />
                </div>
              </div>

              <span className="flex h-8 w-8 shrink-0 items-center justify-center self-start rounded-full bg-slate-50 text-slate-500 transition group-hover:bg-slate-100">
                <MoreVertical className="h-4 w-4" />
              </span>
            </Link>
          ))}
        </div>
      )}

      {/* Menú inferior fijo tipo app móvil */}
      <nav
        aria-label="Filtros del catálogo"
        className="fixed inset-x-4 bottom-4 z-20 mx-auto max-w-lg rounded-[22px] border border-slate-200/70 bg-white/95 p-1.5 shadow-[0_14px_38px_rgba(4,25,58,0.16)] backdrop-blur-md"
      >
        <div className="grid grid-cols-3 gap-1">
          {navTabs.map(({ key, label, count, Icon }) => {
            const active = tab === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`relative flex flex-col items-center justify-center gap-0.5 rounded-[16px] py-2.5 text-[11.5px] transition ${
                  active
                    ? "bg-gradient-to-r from-[#041d46] to-[#083e87] font-semibold text-white shadow-[0_6px_16px_rgba(4,29,70,0.28)]"
                    : "font-medium text-slate-600 hover:bg-slate-50"
                }`}
              >
                <span className="relative">
                  <Icon
                    className="h-[19px] w-[19px]"
                    strokeWidth={active ? 2.15 : 1.85}
                  />
                  {count > 0 ? (
                    <span
                      className={`absolute -right-2.5 -top-1.5 flex h-[16px] min-w-[16px] items-center justify-center rounded-full px-1 text-[9.5px] font-bold leading-none ${
                        active
                          ? "bg-[#2390ff] text-white"
                          : "bg-slate-200 text-slate-700"
                      }`}
                    >
                      {count}
                    </span>
                  ) : null}
                </span>
                <span className="mt-0.5 truncate">{label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
