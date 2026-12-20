"use client";

import { useMemo, useState } from "react";
import {
  ExternalLink,
  MessageCircle,
  Search,
  Users,
} from "lucide-react";
import { buildWaMeUrl } from "@/lib/whatsapp-links";
import { Pagination } from "./Pagination";

const PAGE_SIZE = 10;

export interface AdminUserItem {
  id: string;
  name: string;
  email: string;
  avatarUrl: string | null;
  whatsappNumber: string | null;
  createdAt: string;
  pendingRequestsCount: number;
  totalRequestsCount: number;
  activePermissionsCount: number;
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleString("es-ES", {
    dateStyle: "short",
    timeStyle: "short",
  });
}

export function UsersManager({
  initialUsers,
}: {
  initialUsers: AdminUserItem[];
}) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return initialUsers;
    return initialUsers.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.whatsappNumber ?? "").toLowerCase().includes(q)
    );
  }, [initialUsers, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-md">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Buscar por nombre, correo o WhatsApp..."
            className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>
        <p className="text-sm text-slate-600">
          <span className="font-semibold text-slate-900">{filtered.length}</span>{" "}
          de {initialUsers.length} usuario(s) registrado(s)
        </p>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
          <Users className="mx-auto h-9 w-9 text-slate-400" />
          <p className="mt-3 text-sm font-medium text-slate-700">
            {initialUsers.length === 0
              ? "Aún no hay usuarios registrados con Google."
              : "No se encontraron usuarios que coincidan con tu búsqueda."}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200/80 bg-white shadow-[0_8px_28px_rgba(15,23,42,0.06)]">
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50/90 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3.5">Usuario</th>
                <th className="px-4 py-3.5">Correo</th>
                <th className="px-4 py-3.5">WhatsApp</th>
                <th className="px-4 py-3.5">Solicitudes</th>
                <th className="px-4 py-3.5">Videos autorizados</th>
                <th className="px-4 py-3.5">Registro</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginated.map((user) => {
                const waUrl = user.whatsappNumber
                  ? buildWaMeUrl(
                      user.whatsappNumber,
                      `Hola, ${user.name}. Te escribimos desde la plataforma de Videos Privados.`
                    )
                  : null;

                return (
                  <tr key={user.id} className="align-middle hover:bg-slate-50/70">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        {user.avatarUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={user.avatarUrl}
                            alt={user.name}
                            className="h-9 w-9 shrink-0 rounded-full object-cover ring-1 ring-slate-200"
                          />
                        ) : (
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white">
                            {user.name.slice(0, 1).toUpperCase()}
                          </div>
                        )}
                        <span className="font-semibold text-slate-900">
                          {user.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600">
                      {user.email}
                    </td>
                    <td className="px-4 py-3.5">
                      {user.whatsappNumber ? (
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-medium text-slate-800">
                            {user.whatsappNumber}
                          </span>
                          {waUrl ? (
                            <a
                              href={waUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="Abrir WhatsApp manual"
                              className="inline-flex items-center gap-1 rounded-lg border border-green-200 bg-green-50 px-2 py-1 text-[11px] font-semibold text-green-700 hover:bg-green-100"
                            >
                              <MessageCircle className="h-3 w-3" />
                              wa.me
                              <ExternalLink className="h-2.5 w-2.5" />
                            </a>
                          ) : null}
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400">
                          No registrado
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-700">
                      {user.pendingRequestsCount > 0 ? (
                        <span className="mr-1.5 inline-flex rounded-full bg-amber-50 px-2 py-0.5 font-semibold text-amber-700">
                          {user.pendingRequestsCount} pendiente(s)
                        </span>
                      ) : null}
                      <span className="text-slate-500">
                        {user.totalRequestsCount} total
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          user.activePermissionsCount > 0
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {user.activePermissionsCount} activo(s)
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600">
                      {formatDate(user.createdAt)}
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
        totalItems={filtered.length}
        onPageChange={setPage}
      />
    </div>
  );
}
