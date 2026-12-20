"use client";

import { useState } from "react";
import {
  AlertCircle,
  Edit3,
  Eye,
  EyeOff,
  Film,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { Pagination } from "./Pagination";

const PAGE_SIZE = 10;

export interface AdminVideoItem {
  id: string;
  title: string;
  description: string;
  provider: "GOOGLE_DRIVE";
  providerVideoId: string;
  thumbnailUrl: string | null;
  mimeType: string;
  isPublished: boolean;
  sortOrder: number;
  createdAt: string;
  pendingCount: number;
  activePermissionsCount: number;
}

const EMPTY_FORM = {
  title: "",
  description: "",
  providerVideoId: "",
  thumbnailUrl: "",
  mimeType: "video/mp4",
  isPublished: true,
  sortOrder: 0,
};

export function VideosManager({
  initialVideos,
}: {
  initialVideos: AdminVideoItem[];
}) {
  const [videos, setVideos] = useState<AdminVideoItem[]>(initialVideos);
  const [statusFilter, setStatusFilter] = useState<
    "TODOS" | "PUBLICADOS" | "OCULTOS"
  >("TODOS");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);

  const normalizedQuery = query.trim().toLowerCase();
  const visibleVideos = videos.filter((v) => {
    if (statusFilter === "PUBLICADOS" && !v.isPublished) return false;
    if (statusFilter === "OCULTOS" && v.isPublished) return false;
    if (!normalizedQuery) return true;
    return (
      v.title.toLowerCase().includes(normalizedQuery) ||
      v.description.toLowerCase().includes(normalizedQuery)
    );
  });

  const totalPages = Math.max(1, Math.ceil(visibleVideos.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedVideos = visibleVideos.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function openCreate() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError(null);
    setShowForm(true);
  }

  function openEdit(video: AdminVideoItem) {
    setEditingId(video.id);
    setForm({
      title: video.title,
      description: video.description,
      providerVideoId: video.providerVideoId,
      thumbnailUrl: video.thumbnailUrl ?? "",
      mimeType: video.mimeType,
      isPublished: video.isPublished,
      sortOrder: video.sortOrder,
    });
    setError(null);
    setShowForm(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const payload = {
        ...form,
        provider: "GOOGLE_DRIVE" as const,
        sortOrder: Number(form.sortOrder) || 0,
      };
      const url = editingId
        ? `/api/admin/videos/${editingId}`
        : "/api/admin/videos";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error ?? "No se pudo guardar el video.");
        return;
      }

      const saved = data.video;
      if (editingId) {
        setVideos((prev) =>
          prev.map((v) =>
            v.id === editingId
              ? {
                  ...v,
                  title: saved.title,
                  description: saved.description,
                  providerVideoId: saved.providerVideoId,
                  thumbnailUrl: saved.thumbnailUrl,
                  mimeType: saved.mimeType,
                  isPublished: saved.isPublished,
                  sortOrder: saved.sortOrder,
                }
              : v
          )
        );
      } else {
        setVideos((prev) => [
          {
            id: saved.id,
            title: saved.title,
            description: saved.description,
            provider: saved.provider,
            providerVideoId: saved.providerVideoId,
            thumbnailUrl: saved.thumbnailUrl,
            mimeType: saved.mimeType,
            isPublished: saved.isPublished,
            sortOrder: saved.sortOrder,
            createdAt: saved.createdAt,
            pendingCount: 0,
            activePermissionsCount: 0,
          },
          ...prev,
        ]);
      }

      setShowForm(false);
      setEditingId(null);
      setForm(EMPTY_FORM);
    } catch {
      setError("Error de conexión al guardar el video.");
    } finally {
      setSaving(false);
    }
  }

  async function togglePublish(video: AdminVideoItem) {
    setBusyId(video.id);
    setError(null);
    try {
      const res = await fetch(`/api/admin/videos/${video.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublished: !video.isPublished }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error ?? "No se pudo cambiar la visibilidad.");
        return;
      }
      setVideos((prev) =>
        prev.map((v) =>
          v.id === video.id ? { ...v, isPublished: data.video.isPublished } : v
        )
      );
    } catch {
      setError("Error de conexión.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(video: AdminVideoItem) {
    if (
      !window.confirm(
        `¿Eliminar "${video.title}"? Esto también eliminará sus solicitudes y permisos registrados.`
      )
    ) {
      return;
    }

    setBusyId(video.id);
    setError(null);
    try {
      const res = await fetch(`/api/admin/videos/${video.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data?.error ?? "No se pudo eliminar el video.");
        return;
      }
      setVideos((prev) => prev.filter((v) => v.id !== video.id));
    } catch {
      setError("Error de conexión.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { key: "TODOS", label: `Todos (${videos.length})` },
              {
                key: "PUBLICADOS",
                label: `Publicados (${videos.filter((v) => v.isPublished).length})`,
              },
              {
                key: "OCULTOS",
                label: `Ocultos (${videos.filter((v) => !v.isPublished).length})`,
              },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => {
                setStatusFilter(tab.key);
                setPage(1);
              }}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                statusFilter === tab.key
                  ? "bg-slate-900 text-white"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          <div className="relative flex-1 sm:w-64 sm:flex-none">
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
              placeholder="Buscar video..."
              className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-xs text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-gradient-to-r from-[#041d46] to-[#083e87] px-4 text-xs font-semibold text-white shadow-sm transition hover:brightness-110"
          >
            <Plus className="h-4 w-4" />
            Nuevo video
          </button>
        </div>
      </div>

      {error ? (
        <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      ) : null}

      {showForm ? (
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">
              {editingId ? "Editar video" : "Registrar video (Google Drive)"}
            </h2>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              aria-label="Cerrar formulario"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-800">
                Título del video
              </label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Ej. Capacitación comercial"
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-800">
                ID o enlace del archivo en Google Drive
              </label>
              <p className="mt-0.5 text-xs text-slate-500">
                El sistema extrae automáticamente el ID y nunca lo expone al
                usuario final.
              </p>
              <input
                type="text"
                required
                value={form.providerVideoId}
                onChange={(e) =>
                  setForm({ ...form, providerVideoId: e.target.value })
                }
                placeholder="Ej. 1aBcDeFgHiJkLmNoPqRsTuVwXyZ o URL de Drive"
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-800">
                Descripción
              </label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Breve descripción del contenido del video..."
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-800">
                URL de portada (opcional)
              </label>
              <input
                type="url"
                value={form.thumbnailUrl}
                onChange={(e) =>
                  setForm({ ...form, thumbnailUrl: e.target.value })
                }
                placeholder="https://..."
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-slate-800">
                  Orden
                </label>
                <input
                  type="number"
                  min={0}
                  max={9999}
                  value={form.sortOrder}
                  onChange={(e) =>
                    setForm({ ...form, sortOrder: Number(e.target.value) })
                  }
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-800">
                  Tipo MIME
                </label>
                <input
                  type="text"
                  value={form.mimeType}
                  onChange={(e) =>
                    setForm({ ...form, mimeType: e.target.value })
                  }
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-800">
                <input
                  type="checkbox"
                  checked={form.isPublished}
                  onChange={(e) =>
                    setForm({ ...form, isPublished: e.target.checked })
                  }
                  className="h-4 w-4 rounded border-slate-300 text-blue-600"
                />
                Publicado en el catálogo de usuarios
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-gradient-to-r from-[#041d46] to-[#083e87] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:brightness-110 disabled:opacity-60"
            >
              {saving
                ? "Guardando..."
                : editingId
                  ? "Guardar cambios"
                  : "Crear video"}
            </button>
          </div>
        </form>
      ) : null}

      {visibleVideos.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
          <Film className="mx-auto h-9 w-9 text-slate-400" />
          <p className="mt-3 text-sm font-medium text-slate-700">
            {videos.length === 0
              ? "Aún no has registrado videos."
              : "No hay videos que coincidan con tu búsqueda o filtro."}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full min-w-[740px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Video</th>
                <th className="px-4 py-3">ID Google Drive</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3">Actividad</th>
                <th className="px-4 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedVideos.map((video) => (
                <tr key={video.id} className="align-top hover:bg-slate-50/70">
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-slate-900 first-letter:uppercase">
                      {video.title}
                    </p>
                    {video.description ? (
                      <p className="mt-0.5 line-clamp-1 text-xs text-slate-500 first-letter:uppercase">
                        {video.description}
                      </p>
                    ) : null}
                  </td>
                  <td className="px-4 py-3.5">
                    <code className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-700">
                      {video.providerVideoId}
                    </code>
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        video.isPublished
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {video.isPublished ? "Publicado" : "Oculto"}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-600">
                    <p>{video.pendingCount} pendiente(s)</p>
                    <p>{video.activePermissionsCount} autorizado(s)</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex justify-end gap-1.5">
                      <button
                        type="button"
                        disabled={busyId === video.id}
                        onClick={() => togglePublish(video)}
                        title={video.isPublished ? "Ocultar" : "Publicar"}
                        className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 disabled:opacity-50"
                      >
                        {video.isPublished ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(video)}
                        title="Editar"
                        className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        disabled={busyId === video.id}
                        onClick={() => handleDelete(video)}
                        title="Eliminar"
                        className="rounded-lg border border-rose-200 p-2 text-rose-600 hover:bg-rose-50 disabled:opacity-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination
        page={safePage}
        pageSize={PAGE_SIZE}
        totalItems={visibleVideos.length}
        onPageChange={setPage}
      />
    </div>
  );
}
