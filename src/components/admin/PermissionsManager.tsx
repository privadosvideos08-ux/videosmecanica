"use client";

import { useState } from "react";
import { AlertCircle, ShieldOff } from "lucide-react";

export interface AdminPermissionItem {
  id: string;
  isActive: boolean;
  grantedAt: string;
  revokedAt: string | null;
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

function formatDate(iso: string) {
  return new Date(iso).toLocaleString("es-ES", {
    dateStyle: "short",
    timeStyle: "short",
  });
}

export function PermissionsManager({
  initialPermissions,
}: {
  initialPermissions: AdminPermissionItem[];
}) {
  const [permissions, setPermissions] =
    useState<AdminPermissionItem[]>(initialPermissions);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleRevoke(perm: AdminPermissionItem) {
    if (
      !window.confirm(
        `¿Revocar el permiso de ${perm.user.name} para el video "${perm.video.title}"?`
      )
    ) {
      return;
    }

    setBusyId(perm.id);
    setError(null);
    try {
      const res = await fetch(`/api/admin/permissions/${perm.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error ?? "No se pudo revocar el permiso.");
        return;
      }

      setPermissions((prev) =>
        prev.map((item) =>
          item.id === perm.id
            ? {
                ...item,
                isActive: false,
                revokedAt: data.permission.revokedAt,
              }
            : item
        )
      );
    } catch {
      setError("Error de conexión al revocar el permiso.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-4">
      {error ? (
        <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      ) : null}

      {permissions.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center text-sm text-slate-500">
          Todavía no se han otorgado permisos de visualización.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Usuario</th>
                <th className="px-4 py-3">Video autorizado</th>
                <th className="px-4 py-3">Otorgado</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {permissions.map((perm) => (
                <tr key={perm.id} className="align-top hover:bg-slate-50/70">
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-slate-900">
                      {perm.user.name}
                    </p>
                    <p className="text-xs text-slate-500">{perm.user.email}</p>
                  </td>
                  <td className="px-4 py-3.5 font-medium text-slate-900">
                    {perm.video.title}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-600">
                    {formatDate(perm.grantedAt)}
                    {perm.revokedAt ? (
                      <p className="mt-0.5 text-rose-600">
                        Revocado: {formatDate(perm.revokedAt)}
                      </p>
                    ) : null}
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        perm.isActive
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {perm.isActive ? "Activo" : "Revocado"}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    {perm.isActive ? (
                      <button
                        type="button"
                        disabled={busyId === perm.id}
                        onClick={() => handleRevoke(perm)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-60"
                      >
                        <ShieldOff className="h-3.5 w-3.5" />
                        Revocar acceso
                      </button>
                    ) : (
                      <span className="text-xs text-slate-400">Sin acceso</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
