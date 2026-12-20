"use client";

import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  ExternalLink,
  MessageCircle,
  Search,
  XCircle,
} from "lucide-react";
import {
  buildApprovalWaMessage,
  buildPendingRequestWaMessage,
  buildWaMeUrl,
} from "@/lib/whatsapp-links";
import { Pagination } from "./Pagination";

const PAGE_SIZE = 10;

export type RequestStatus = "PENDIENTE" | "APROBADA" | "RECHAZADA";

export interface AdminRequestItem {
  id: string;
  status: RequestStatus;
  createdAt: string;
  reviewedAt: string | null;
  adminWaOpenedAt: string | null;
  approvalWaOpenedAt: string | null;
  user: {
    id: string;
    name: string;
    email: string;
    whatsappNumber: string | null;
  };
  video: {
    id: string;
    title: string;
  };
}

interface RequestsManagerProps {
  initialRequests: AdminRequestItem[];
  initialFilter: "TODAS" | RequestStatus;
  adminWhatsappNumber: string;
  appUrl: string;
}

const STATUS_BADGE: Record<
  RequestStatus,
  { label: string; className: string; Icon: typeof Clock }
> = {
  PENDIENTE: {
    label: "PENDIENTE",
    className: "border-amber-200 bg-amber-50 text-amber-700",
    Icon: Clock,
  },
  APROBADA: {
    label: "APROBADA",
    className: "border-emerald-200 bg-emerald-50 text-emerald-700",
    Icon: CheckCircle2,
  },
  RECHAZADA: {
    label: "RECHAZADA",
    className: "border-rose-200 bg-rose-50 text-rose-700",
    Icon: XCircle,
  },
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleString("es-ES", {
    dateStyle: "short",
    timeStyle: "short",
  });
}

export function RequestsManager({
  initialRequests,
  initialFilter,
  adminWhatsappNumber,
  appUrl,
}: RequestsManagerProps) {
  const [requests, setRequests] = useState<AdminRequestItem[]>(initialRequests);
  const [filter, setFilter] = useState<"TODAS" | RequestStatus>(initialFilter);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const normalizedQuery = query.trim().toLowerCase();
  const visible = requests.filter((r) => {
    if (filter !== "TODAS" && r.status !== filter) return false;
    if (!normalizedQuery) return true;
    return (
      r.user.name.toLowerCase().includes(normalizedQuery) ||
      r.user.email.toLowerCase().includes(normalizedQuery) ||
      (r.user.whatsappNumber ?? "").toLowerCase().includes(normalizedQuery) ||
      r.video.title.toLowerCase().includes(normalizedQuery)
    );
  });
  const totalPages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = visible.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  async function handleAction(id: string, action: "approve" | "reject") {
    setBusyId(id);
    setError(null);
    try {
      const res = await fetch(`/api/admin/requests/${id}/${action}`, {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error ?? "No se pudo actualizar la solicitud.");
        return;
      }

      setRequests((prev) =>
        prev.map((item) =>
          item.id === id
            ? {
                ...item,
                status: data.request.status,
                reviewedAt: data.request.reviewedAt,
              }
            : item
        )
      );
    } catch {
      setError("Error de conexión al actualizar la solicitud.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleMarkOpened(
    id: string,
    type: "admin_request" | "user_approval"
  ) {
    try {
      const res = await fetch(`/api/admin/requests/${id}/mark-notified`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type }),
      });
      if (!res.ok) return;
      const data = await res.json();
      setRequests((prev) =>
        prev.map((item) =>
          item.id === id
            ? {
                ...item,
                adminWaOpenedAt: data.request.adminWaOpenedAt,
                approvalWaOpenedAt: data.request.approvalWaOpenedAt,
              }
            : item
        )
      );
    } catch {
      // No bloquear la apertura manual de wa.me si falla el registro de fecha
    }
  }

  const tabs: Array<{ key: "TODAS" | RequestStatus; label: string }> = [
    { key: "TODAS", label: `Todas (${requests.length})` },
    {
      key: "PENDIENTE",
      label: `Pendientes (${requests.filter((r) => r.status === "PENDIENTE").length})`,
    },
    {
      key: "APROBADA",
      label: `Aprobadas (${requests.filter((r) => r.status === "APROBADA").length})`,
    },
    {
      key: "RECHAZADA",
      label: `Rechazadas (${requests.filter((r) => r.status === "RECHAZADA").length})`,
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => {
                setFilter(tab.key);
                setPage(1);
              }}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                filter === tab.key
                  ? "bg-slate-900 text-white"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full max-w-xs">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Buscar usuario, correo o video..."
            className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-xs text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>
      </div>

      {error ? (
        <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      ) : null}

      {visible.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center text-sm text-slate-500">
          No hay solicitudes para mostrar en este filtro.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Usuario</th>
                <th className="px-4 py-3">Video solicitado</th>
                <th className="px-4 py-3">Fecha</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginated.map((req) => {
                const badge = STATUS_BADGE[req.status];
                const StatusIcon = badge.Icon;

                const pendingWaUrl = adminWhatsappNumber
                  ? buildWaMeUrl(
                      adminWhatsappNumber,
                      buildPendingRequestWaMessage({
                        userName: req.user.name,
                        userEmail: req.user.email,
                        videoTitle: req.video.title,
                        panelUrl: `${appUrl}/admin/solicitudes`,
                      })
                    )
                  : null;

                const approvalWaUrl = req.user.whatsappNumber
                  ? buildWaMeUrl(
                      req.user.whatsappNumber,
                      buildApprovalWaMessage({
                        userName: req.user.name,
                        videoTitle: req.video.title,
                        appUrl: `${appUrl}/videos/${req.video.id}`,
                      })
                    )
                  : null;

                return (
                  <tr key={req.id} className="align-top hover:bg-slate-50/70">
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-slate-900">
                        {req.user.name}
                      </p>
                      <p className="text-xs text-slate-500">{req.user.email}</p>
                      <p className="mt-1 text-xs text-slate-600">
                        WhatsApp:{" "}
                        {req.user.whatsappNumber ? (
                          <span className="font-medium">
                            {req.user.whatsappNumber}
                          </span>
                        ) : (
                          <span className="text-slate-400">No registrado</span>
                        )}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-slate-900 first-letter:uppercase">
                        {req.video.title}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600">
                      {formatDate(req.createdAt)}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold ${badge.className}`}
                      >
                        <StatusIcon className="h-3.5 w-3.5" />
                        {badge.label}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-wrap justify-end gap-2">
                        {req.status === "PENDIENTE" ? (
                          <>
                            <button
                              type="button"
                              disabled={busyId === req.id}
                              onClick={() => handleAction(req.id, "approve")}
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Aprobar
                            </button>
                            <button
                              type="button"
                              disabled={busyId === req.id}
                              onClick={() => handleAction(req.id, "reject")}
                              className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              Rechazar
                            </button>
                            {pendingWaUrl ? (
                              <a
                                href={pendingWaUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={() =>
                                  void handleMarkOpened(req.id, "admin_request")
                                }
                                className="inline-flex items-center gap-1 rounded-lg border border-green-300 bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-800 hover:bg-green-100"
                              >
                                <MessageCircle className="h-3.5 w-3.5" />
                                WhatsApp (Solicitud)
                                <ExternalLink className="h-3 w-3" />
                              </a>
                            ) : null}
                          </>
                        ) : null}

                        {req.status === "APROBADA" ? (
                          approvalWaUrl ? (
                            <div className="flex flex-col items-end gap-1">
                              <a
                                href={approvalWaUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={() =>
                                  void handleMarkOpened(req.id, "user_approval")
                                }
                                className="inline-flex items-center gap-1.5 rounded-lg bg-green-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-green-700"
                              >
                                <MessageCircle className="h-3.5 w-3.5" />
                                Enviar WhatsApp de aprobación
                                <ExternalLink className="h-3 w-3" />
                              </a>
                              {req.approvalWaOpenedAt ? (
                                <span className="text-[11px] text-slate-400">
                                  Abierto: {formatDate(req.approvalWaOpenedAt)}
                                </span>
                              ) : null}
                            </div>
                          ) : (
                            <span className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-100 px-3 py-1.5 text-xs text-slate-500">
                              Usuario sin WhatsApp
                            </span>
                          )
                        ) : null}

                        {req.status === "RECHAZADA" ? (
                          <span className="text-xs text-slate-400">
                            Sin acceso (puede volver a solicitar)
                          </span>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <Pagination
        page={safePage}
        pageSize={PAGE_SIZE}
        totalItems={visible.length}
        onPageChange={setPage}
      />
    </div>
  );
}
