import { esEmailValido, type ResultadoValidacion } from "../common";

export const CANDIDATO_ESTADOS = ["Postulado"] as const;
export type CandidatoEstado = (typeof CANDIDATO_ESTADOS)[number];

export const ESTADO_CANDIDATO_INICIAL: CandidatoEstado = "Postulado";

export interface CandidatoInput {
  nombre: string;
  email: string;
  telefono?: string;
  vacanteId: string;
}

export function validarCandidato(input: CandidatoInput): ResultadoValidacion {
  const errores: Record<string, string> = {};

  if (!input.nombre.trim()) errores.nombre = "El campo nombre es obligatorio";
  if (!input.email.trim()) {
    errores.email = "El campo correo es obligatorio";
  } else if (!esEmailValido(input.email)) {
    errores.email = "El campo correo no es válido";
  }
  if (!input.vacanteId) errores.vacanteId = "Debe seleccionar una vacante";

  return { ok: Object.keys(errores).length === 0, errores };
}
