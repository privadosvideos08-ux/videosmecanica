"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Search,
  Trash2,
  Users,
} from "lucide-react";
import { buildWaMeUrl } from "@/lib/whatsapp-links";
import { Pagination } from "./Pagination";
import { UserAvatar } from "@/components/ui/UserAvatar";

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

function WhatsAppIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M12.04 2C6.52 2 2.04 6.48 2.04 12c0 1.77.46 3.5 1.34 5.02L2 22l5.12-1.34A9.96 9.96 0 0 0 12.04 22c5.52 0 10-4.48 10-10S17.56 2 12.04 2Zm5.82 14.22c-.24.68-1.4 1.3-1.94 1.38-.5.07-1.13.1-1.82-.11-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.8-4.18-4.95-4.38-.14-.2-1.18-1.57-1.18-3 0-1.42.74-2.12 1.01-2.41.27-.29.59-.36.79-.36h.57c.18 0 .43-.07.67.51.25.6.84 2.06.92 2.21.07.15.12.33.02.53-.1.2-.15.32-.29.49-.15.17-.31.38-.44.51-.15.15-.3.31-.13.6.17.29.76 1.25 1.63 2.02 1.12 1 2.06 1.31 2.36 1.46.29.15.46.12.63-.07.17-.2.73-.85.93-1.14.2-.29.39-.24.66-.14.27.1 1.71.81 2 .95.29.15.49.22.56.34.07.12.07.7-.17 1.38Z" />
    </svg>
  );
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
  const router = useRouter();
  const [users, setUsers] = useState<AdminUserItem[]>(initialUsers);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.whatsappNumber ?? "").toLowerCase().includes(q)
    );
  }, [users, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  async function handleDelete(user: AdminUserItem) {
    const confirmed = window.confirm(
      `¿Eliminar permanentemente a "${user.name}" (${user.email})?\n\nEsta acción es irreversible y borrará de la base de datos al usuario, todas sus solicitudes y todos sus permisos de video.`
    );
    if (!confirmed) return;

    setBusyId(user.id);
    setError(null);
    try {
      const res = await fetch(`/api/admin/users/${user.id}`, {
        method: "DELETE",
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(data?.error ?? "No se pudo eliminar el usuario.");
        return;
      }

      setUsers((prev) => prev.filter((item) => item.id !== user.id));
      router.refresh();
    } catch {
      setError("Error de conexión al eliminar el usuario.");
    } finally {
      setBusyId(null);
    }
  }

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
          de {users.length} usuario(s) registrado(s)
        </p>
      </div>

      {error ? (
        <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      ) : null}

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
          <Users className="mx-auto h-9 w-9 text-slate-400" />
          <p className="mt-3 text-sm font-medium text-slate-700">
            {users.length === 0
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
                <th className="px-4 py-3.5 text-right">Acción</th>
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
                        <div className="h-9 w-9 shrink-0 overflow-hidden rounded-full bg-slate-900 text-white ring-1 ring-slate-200">
                          <UserAvatar
                            src={user.avatarUrl}
                            alt={user.name}
                            className="h-full w-full"
                            iconClassName="h-4 w-4 text-white"
                          />
                        </div>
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
                              title="Abrir WhatsApp"
                              aria-label={`Enviar WhatsApp a ${user.name}`}
                              className="inline-flex items-center justify-center rounded-lg border border-green-200 p-2 text-green-600 transition hover:bg-green-50"
                            >
                              <WhatsAppIcon className="h-4 w-4" />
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
                    <td className="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        disabled={busyId === user.id}
                        onClick={() => handleDelete(user)}
                        title="Eliminar"
                        aria-label={`Eliminar a ${user.name}`}
                        className="rounded-lg border border-rose-200 p-2 text-rose-600 hover:bg-rose-50 disabled:opacity-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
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
