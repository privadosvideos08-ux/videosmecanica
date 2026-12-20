"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Save,
  ShieldCheck,
  UserCog,
} from "lucide-react";

interface AdminSettingsClientProps {
  initialName: string;
  initialEmail: string;
}

function PasswordInput({
  id,
  value,
  onChange,
  placeholder,
  autoComplete,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  autoComplete?: string;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <input
        id={id}
        type={visible ? "text" : "password"}
        required
        autoComplete={autoComplete}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder ?? "••••••••"}
        className="h-11 w-full rounded-xl border border-slate-300 bg-white pl-3.5 pr-11 text-sm text-slate-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
      />
      <button
        type="button"
        onClick={() => setVisible((prev) => !prev)}
        aria-label={visible ? "Ocultar contraseña" : "Ver contraseña"}
        className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
      >
        {visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
      </button>
    </div>
  );
}

export function AdminSettingsClient({
  initialName,
  initialEmail,
}: AdminSettingsClientProps) {
  const router = useRouter();

  // Estado formulario Datos de acceso
  const [name, setName] = useState(initialName);
  const [email, setEmail] = useState(initialEmail);
  const [profilePassword, setProfilePassword] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState<{
    type: "ok" | "error";
    text: string;
  } | null>(null);

  // Estado formulario Contraseña
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordMsg, setPasswordMsg] = useState<{
    type: "ok" | "error";
    text: string;
  } | null>(null);

  async function handleProfileSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg(null);
    try {
      const res = await fetch("/api/admin/settings/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          currentPassword,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setProfileMsg({
          type: "error",
          text: data?.error ?? "No se pudieron guardar los datos.",
        });
        return;
      }

      setName(data.admin.name);
      setEmail(data.admin.email);
      setProfilePassword("");
      setProfileMsg({
        type: "ok",
        text: "Datos de acceso actualizados correctamente.",
      });
      router.refresh();
    } catch {
      setProfileMsg({
        type: "error",
        text: "Error de conexión al guardar los datos.",
      });
    } finally {
      setSavingProfile(false);
    }
  }

  async function handlePasswordSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPasswordMsg(null);

    if (newPassword.length < 8) {
      setPasswordMsg({
        type: "error",
        text: "La nueva contraseña debe tener al menos 8 caracteres.",
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordMsg({
        type: "error",
        text: "La nueva contraseña y su confirmación no coinciden.",
      });
      return;
    }

    setSavingPassword(true);
    try {
      const res = await fetch("/api/admin/settings/password", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword,
          newPassword,
          confirmPassword,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setPasswordMsg({
          type: "error",
          text: data?.error ?? "No se pudo cambiar la contraseña.",
        });
        return;
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordMsg({
        type: "ok",
        text: "Contraseña actualizada correctamente. Úsala en tu próximo inicio de sesión.",
      });
    } catch {
      setPasswordMsg({
        type: "error",
        text: "Error de conexión al actualizar la contraseña.",
      });
    } finally {
      setSavingPassword(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-5 lg:grid-cols-2">
        {/* Tarjeta 1: Datos de acceso */}
        <form
          onSubmit={handleProfileSubmit}
          className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_8px_28px_rgba(15,23,42,0.06)]"
        >
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#e8f1ff] text-[#2563eb]">
                <UserCog className="h-5 w-5" strokeWidth={2} />
              </span>
              <div>
                <h2 className="text-[17px] font-bold text-[#051226]">
                  Datos de acceso
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Actualiza tu nombre visible y el correo con el que ingresas a{" "}
                  <code>/admin/login</code>.
                </p>
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-name"
                className="mb-1.5 block text-sm font-medium text-slate-800"
              >
                Nombre del administrador
              </label>
              <input
                id="admin-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div>
              <label
                htmlFor="admin-email-setting"
                className="mb-1.5 block text-sm font-medium text-slate-800"
              >
                Correo administrativo (usuario)
              </label>
              <input
                id="admin-email-setting"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div>
              <label
                htmlFor="profile-current-password"
                className="mb-1.5 block text-sm font-medium text-slate-800"
              >
                Contraseña actual (para confirmar)
              </label>
              <PasswordInput
                id="profile-current-password"
                value={profilePassword}
                onChange={setProfilePassword}
                autoComplete="current-password"
              />
            </div>

            {profileMsg ? (
              <div
                className={`flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-medium ${
                  profileMsg.type === "ok"
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                    : "border-rose-200 bg-rose-50 text-rose-700"
                }`}
              >
                {profileMsg.type === "ok" ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                ) : (
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                )}
                <span>{profileMsg.text}</span>
              </div>
            ) : null}
          </div>

          <button
            type="submit"
            disabled={savingProfile}
            className="mt-6 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#041d46] to-[#083e87] px-4 text-sm font-semibold text-white shadow-sm transition hover:brightness-110 disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            {savingProfile ? "Guardando..." : "Guardar datos de acceso"}
          </button>
        </form>

        {/* Tarjeta 2: Cambiar contraseña */}
        <form
          onSubmit={handlePasswordSubmit}
          className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_8px_28px_rgba(15,23,42,0.06)]"
        >
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#fcf1d8] text-[#cb921f]">
                <KeyRound className="h-5 w-5" strokeWidth={2} />
              </span>
              <div>
                <h2 className="text-[17px] font-bold text-[#051226]">
                  Cambiar contraseña
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Usa una contraseña segura de al menos 8 caracteres, distinta a
                  la actual.
                </p>
              </div>
            </div>

            <div>
              <label
                htmlFor="current-password"
                className="mb-1.5 block text-sm font-medium text-slate-800"
              >
                Contraseña actual
              </label>
              <PasswordInput
                id="current-password"
                value={currentPassword}
                onChange={setCurrentPassword}
                autoComplete="current-password"
              />
            </div>

            <div>
              <label
                htmlFor="new-password"
                className="mb-1.5 block text-sm font-medium text-slate-800"
              >
                Nueva contraseña
              </label>
              <PasswordInput
                id="new-password"
                value={newPassword}
                onChange={setNewPassword}
                placeholder="Mínimo 8 caracteres"
                autoComplete="new-password"
              />
            </div>

            <div>
              <label
                htmlFor="confirm-password"
                className="mb-1.5 block text-sm font-medium text-slate-800"
              >
                Confirmar nueva contraseña
              </label>
              <PasswordInput
                id="confirm-password"
                value={confirmPassword}
                onChange={setConfirmPassword}
                placeholder="Repite la nueva contraseña"
                autoComplete="new-password"
              />
            </div>

            {passwordMsg ? (
              <div
                className={`flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-medium ${
                  passwordMsg.type === "ok"
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                    : "border-rose-200 bg-rose-50 text-rose-700"
                }`}
              >
                {passwordMsg.type === "ok" ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                ) : (
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                )}
                <span>{passwordMsg.text}</span>
              </div>
            ) : null}
          </div>

          <button
            type="submit"
            disabled={savingPassword}
            className="mt-6 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#d49622] via-[#e7b245] to-[#b97e18] px-4 text-sm font-semibold text-white shadow-sm transition hover:brightness-105 disabled:opacity-60"
          >
            <KeyRound className="h-4 w-4" />
            {savingPassword ? "Actualizando..." : "Actualizar contraseña"}
          </button>
        </form>
      </div>

      {/* Nota de seguridad */}
      <div className="flex items-start gap-3 rounded-2xl border border-slate-200/80 bg-white px-5 py-4 text-xs leading-relaxed text-slate-600 shadow-sm">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
        <p>
          Por seguridad, las contraseñas se almacenan cifradas con{" "}
          <strong>scrypt + salt aleatorio</strong> y nunca se muestran ni se
          devuelven desde el servidor. Cualquier cambio de correo o contraseña
          requiere confirmar tu contraseña actual.
        </p>
      </div>
    </div>
  );
}
