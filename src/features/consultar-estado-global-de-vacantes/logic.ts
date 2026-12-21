import type { VacanteGlobalItem, FiltrosGlobales } from "./types";

export const ETAPAS_PROCESO = ["Postulado", "Entrevista", "Prueba técnica", "Contratado", "Rechazado"] as const;

export function calcularDiasInactivo(fechaModificacion: string | Date, fechaActual: Date = new Date()): number {
  const fechaMod = new Date(fechaModificacion);
  if (isNaN(fechaMod.getTime())) return 0;
  const diffTime = fechaActual.getTime() - fechaMod.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  return Math.max(0, diffDays);
}

export function esVacanteDetenida(diasInactivo: number, estadoVacante: string): boolean {
  if (estadoVacante !== "Abierta") return false;
  return diasInactivo > 14;
}

export function calcularDesgloseEtapas(candidatos: readonly { estado: string }[]): Record<string, number> {
  const desglose: Record<string, number> = {};
  for (const etapa of ETAPAS_PROCESO) {
    desglose[etapa] = 0;
  }
  for (const candidato of candidatos) {
    const estado = candidato.estado || "Postulado";
    desglose[estado] = (desglose[estado] || 0) + 1;
  }
  return desglose;
}

export function filtrarVacantesGlobales(
  vacantes: readonly VacanteGlobalItem[],
  filtros: FiltrosGlobales,
): VacanteGlobalItem[] {
  return vacantes.filter((v) => {
    // REQ-4.1: Mostrar únicamente vacantes con estado activo ("Abierta")
    if (v.estado !== "Abierta") return false;

    // REQ-4.4: Filtro por área solicitante
    if (filtros.area && filtros.area.trim() !== "") {
      if (v.area.trim().toLowerCase() !== filtros.area.trim().toLowerCase()) {
        return false;
      }
    }

    // REQ-4.3 / REQ-4.6: Filtro avanzado por estado crítico (detenida)
    if (filtros.soloDetenidas) {
      if (!v.esDetenida) return false;
    }

    return true;
  });
}
