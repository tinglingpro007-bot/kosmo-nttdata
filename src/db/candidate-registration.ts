import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";

import type { db } from "@/db";
import { candidatos, vacantes } from "@/db/schema";
import {
  ESTADO_CANDIDATO_INICIAL,
  validarCandidato,
  validarVacanteParaPostulacion,
  yaTienePostulacion,
  type CandidatoInput,
} from "@/domain/candidatos";

export type RegistrationResult =
  | { success: true; mensaje: string }
  | { success: false; error?: string; errores?: Record<string, string> };

/** Las vacantes actuales comparten un proceso hasta que exista un modelo explícito. */
export function registrarCandidato(database: typeof db, input: CandidatoInput): RegistrationResult {
  const validacion = validarCandidato(input);
  if (!validacion.ok) return { success: false, errores: validacion.errores };

  return database.transaction<RegistrationResult>((tx) => {
    const vacante = tx.select().from(vacantes).where(eq(vacantes.id, input.vacanteId)).get();
    if (!vacante) return { success: false, error: "La vacante seleccionada no existe." };

    const validacionVacante = validarVacanteParaPostulacion(vacante);
    if (!validacionVacante.ok) {
      return {
        success: false,
        error: Object.values(validacionVacante.errores).join(" "),
        errores: validacionVacante.errores,
      };
    }

    const existentes = tx.select({ email: candidatos.email }).from(candidatos).all();
    if (yaTienePostulacion(input.email, existentes)) {
      return { success: false, error: "El candidato ya está vinculado a una vacante en este proceso de selección." };
    }

    tx.insert(candidatos).values({
      id: randomUUID(),
      nombre: input.nombre.trim(),
      email: input.email.trim().toLowerCase(),
      telefono: input.telefono?.trim() || null,
      vacanteId: vacante.id,
      estado: ESTADO_CANDIDATO_INICIAL,
    }).run();
    return { success: true, mensaje: "Candidato registrado correctamente." };
  }, { behavior: "immediate" });
}
