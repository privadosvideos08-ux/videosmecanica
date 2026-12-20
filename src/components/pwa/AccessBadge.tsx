import { CheckCircle2, Clock, Lock, XCircle } from "lucide-react";
import type { UserVideoAccessState } from "@/lib/video-access";

const BADGE_CONFIG: Record<
  UserVideoAccessState,
  {
    label: string;
    className: string;
    Icon: typeof Lock;
  }
> = {
  APROBADA: {
    label: "Autorizado",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Icon: CheckCircle2,
  },
  PENDIENTE: {
    label: "Solicitud pendiente",
    className: "bg-amber-50 text-amber-700 border-amber-200",
    Icon: Clock,
  },
  RECHAZADA: {
    label: "Solicitud rechazada",
    className: "bg-rose-50 text-rose-700 border-rose-200",
    Icon: XCircle,
  },
  SIN_AUTORIZACION: {
    label: "Requiere autorización",
    className: "bg-slate-100 text-slate-700 border-slate-200",
    Icon: Lock,
  },
};

export function AccessBadge({ state }: { state: UserVideoAccessState }) {
  const { label, className, Icon } = BADGE_CONFIG[state];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${className}`}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {label}
    </span>
  );
}
