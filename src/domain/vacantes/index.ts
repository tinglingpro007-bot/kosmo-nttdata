import type { ResultadoValidacion } from "../common";

export const VACANTE_ESTADOS = ["Abierta", "Cerrada"] as const;
export type VacanteEstado = (typeof VACANTE_ESTADOS)[number];

export const ESTADO_VACANTE_INICIAL: VacanteEstado = "Abierta";

export function soloVacantesAbiertas<T extends { estado: string }>(vacantes: readonly T[]): T[] {
  return vacantes.filter((vacante) => vacante.estado === ESTADO_VACANTE_INICIAL);
}

export interface VacanteInput {
  cargo: string;
  area: string;
  requisitos: string;
  fechaApertura: string;
}

export interface VacanteComparable {
  cargo: string;
  area: string;
  estado: string;
}

export function esFechaValida(fecha: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return false;
  const [anio, mes, dia] = fecha.split("-").map(Number);
  const fechaReal = new Date(Date.UTC(anio, mes - 1, dia));
  return (
    fechaReal.getUTCFullYear() === anio &&
    fechaReal.getUTCMonth() === mes - 1 &&
    fechaReal.getUTCDate() === dia
  );
}

export function validarVacante(input: VacanteInput): ResultadoValidacion {
  const errores: Record<string, string> = {};

  if (!input.cargo.trim()) errores.cargo = "El campo cargo es obligatorio";
  if (!input.area.trim()) errores.area = "El campo área solicitante es obligatorio";
  if (!input.requisitos.trim()) errores.requisitos = "El campo requisitos es obligatorio";

  if (!input.fechaApertura.trim()) {
    errores.fechaApertura = "El campo fecha de apertura es obligatorio";
  } else if (!esFechaValida(input.fechaApertura)) {
    errores.fechaApertura = "La fecha de apertura no es válida";
  }

  return { ok: Object.keys(errores).length === 0, errores };
}

export function esDuplicadoPotencial(
  nueva: Pick<VacanteInput, "cargo" | "area">,
  existentes: readonly VacanteComparable[],
): boolean {
  const normalizar = (valor: string) => valor.trim().toLowerCase();
  return existentes.some(
    (vacante) =>
      vacante.estado === "Abierta" &&
      normalizar(vacante.cargo) === normalizar(nueva.cargo) &&
      normalizar(vacante.area) === normalizar(nueva.area),
  );
}

export function puedeModificarRequisitos(estado: string): boolean {
  return estado === "Abierta";
}
