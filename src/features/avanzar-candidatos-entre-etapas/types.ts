import type { Candidato, Vacante, CandidatoHistorial } from "@/db/schema";

export const ETAPAS_SELECCION = [
  "Postulado",
  "Revisión de Currículum",
  "Entrevista Técnica",
  "Entrevista con RRHH",
  "Contratado",
] as const;

export type EtapaSeleccion = (typeof ETAPAS_SELECCION)[number];

export interface CandidatoConDetalle extends Candidato {
  vacanteCargo?: string;
  vacanteArea?: string;
  vacanteEstado?: string;
  historial?: CandidatoHistorial[];
}

export interface VacanteConCandidatos extends Vacante {
  candidatos: CandidatoConDetalle[];
}
