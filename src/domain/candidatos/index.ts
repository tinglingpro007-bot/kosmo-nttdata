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

export interface VacanteParaPostulacion {
  estado: string;
  cargo: string;
  area: string;
  fechaApertura: string;
}

export function validarVacanteParaPostulacion(vacante: VacanteParaPostulacion): ResultadoValidacion {
  const errores: Record<string, string> = {};
  if (vacante.estado.trim().toLowerCase() === "cerrada") {
    errores.estado = "La vacante seleccionada está cerrada.";
  } else if (vacante.estado !== "Abierta") {
    errores.estado = "La vacante seleccionada no está abierta.";
  }
  if (!vacante.area.trim()) errores.area = "Falta el área solicitante de la vacante.";
  if (!vacante.cargo.trim()) errores.cargo = "Falta el cargo de la vacante.";
  if (!vacante.fechaApertura.trim()) errores.fechaApertura = "Falta la fecha de apertura de la vacante.";
  return { ok: Object.keys(errores).length === 0, errores };
}

export function yaTienePostulacion(email: string, candidatos: readonly { email: string }[]): boolean {
  const normalizado = email.trim().toLowerCase();
  return candidatos.some((candidato) => candidato.email.trim().toLowerCase() === normalizado);
}
