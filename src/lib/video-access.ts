import type { AccessRequestStatus } from "@prisma/client";

export type UserVideoAccessState =
  | "SIN_AUTORIZACION"
  | "PENDIENTE"
  | "APROBADA"
  | "RECHAZADA";

export function computeUserVideoAccessState(params: {
  hasActivePermission: boolean;
  latestRequestStatus: AccessRequestStatus | null;
}): UserVideoAccessState {
  if (params.hasActivePermission) {
    return "APROBADA";
  }
  if (params.latestRequestStatus === "PENDIENTE") {
    return "PENDIENTE";
  }
  if (params.latestRequestStatus === "RECHAZADA") {
    return "RECHAZADA";
  }
  return "SIN_AUTORIZACION";
}
