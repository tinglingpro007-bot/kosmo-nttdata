import { ETAPAS_SELECCION, type EtapaSeleccion } from "./types";

export { ETAPAS_SELECCION };

export function obtenerIndiceEtapa(etapa: string): number {
  const index = ETAPAS_SELECCION.indexOf(etapa as EtapaSeleccion);
  return index !== -1 ? index : 0;
}

export function obtenerSiguienteEtapa(etapaActual: string): string {
  const index = obtenerIndiceEtapa(etapaActual);
  if (index < ETAPAS_SELECCION.length - 1) {
    return ETAPAS_SELECCION[index + 1];
  }
  return ETAPAS_SELECCION[ETAPAS_SELECCION.length - 1];
}

export function validarSecuenciaEtapa(etapaActual: string, etapaDestino: string): { ok: boolean; error?: string } {
  if (etapaActual === "Rechazado") {
    return { ok: false, error: "El candidato ha sido rechazado y no puede avanzar de etapa." };
  }
  if (etapaActual === "Contratado") {
    return { ok: false, error: "El candidato ya ha sido contratado en el proceso." };
  }

  const idxActual = obtenerIndiceEtapa(etapaActual);
  const idxDestino = obtenerIndiceEtapa(etapaDestino);

  if (idxDestino !== idxActual + 1) {
    return {
      ok: false,
      error: `No se permite saltar etapas. Las etapas deben ejecutarse en orden estricto (etapa actual: ${etapaActual}).`,
    };
  }

  return { ok: true };
}

export function verificarVacanteActiva(estadoVacante: string): { ok: boolean; error?: string } {
  if (estadoVacante.trim().toLowerCase() === "cerrada" || estadoVacante !== "Abierta") {
    return { ok: false, error: "No se pueden realizar cambios en vacantes cerradas" };
  }
  return { ok: true };
}

export function validarEntradaAvance(input: {
  etapaActual: string;
  etapaDestino: string;
  estadoVacante: string;
  responsable: string;
}): { ok: boolean; error?: string } {
  const checkVacante = verificarVacanteActiva(input.estadoVacante);
  if (!checkVacante.ok) {
    return checkVacante;
  }

  if (!input.responsable || !input.responsable.trim()) {
    return { ok: false, error: "El campo responsable es obligatorio para registrar el avance." };
  }

  return validarSecuenciaEtapa(input.etapaActual, input.etapaDestino);
}
