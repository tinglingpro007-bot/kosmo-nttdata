export {
  CANDIDATO_ESTADOS,
  ESTADO_CANDIDATO_INICIAL,
  validarCandidato,
} from "@/domain/candidatos";
export type { CandidatoEstado, CandidatoInput } from "@/domain/candidatos";
export {
  ESTADO_VACANTE_INICIAL,
  VACANTE_ESTADOS,
  esDuplicadoPotencial,
  esFechaValida,
  puedeModificarRequisitos,
  validarVacante,
} from "@/domain/vacantes";
export type { VacanteComparable, VacanteEstado, VacanteInput } from "@/domain/vacantes";

export interface ConArea {
  area: string;
}

export function filtrarPorArea<T extends ConArea>(
  items: readonly T[],
  area: string,
): T[] {
  const normalizada = area.trim().toLowerCase();
  if (!normalizada) return [...items];
  return items.filter((item) => item.area.trim().toLowerCase() === normalizada);
}
