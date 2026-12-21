import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";

import type { db } from "@/db";
import { vacanteHistorial, vacantes } from "@/db/schema";
import {
  ESTADO_VACANTE_INICIAL,
  esDuplicadoPotencial,
  puedeModificarRequisitos,
  validarVacante,
  type VacanteInput,
} from "@/domain/vacantes";

type MutationResult =
  | { success: true; mensaje: string }
  | {
      success: false;
      error?: string;
      errores?: Record<string, string>;
      requiereConfirmacion?: boolean;
    };

export function crearVacante(
  database: typeof db,
  input: VacanteInput,
  confirmada = false,
): MutationResult {
  const validacion = validarVacante(input);
  if (!validacion.ok) return { success: false, errores: validacion.errores };

  return database.transaction<MutationResult>((tx) => {
    const abiertas = tx.select().from(vacantes).where(eq(vacantes.estado, "Abierta")).all();
    if (!confirmada && esDuplicadoPotencial(input, abiertas)) {
      return {
        success: false,
        requiereConfirmacion: true,
        error: "Ya existe una vacante abierta con el mismo cargo y área. ¿Desea continuar?",
      };
    }

    const id = randomUUID();
    const cargo = input.cargo.trim();
    const area = input.area.trim();
    tx.insert(vacantes).values({
      id,
      cargo,
      area,
      requisitos: input.requisitos.trim(),
      fechaApertura: input.fechaApertura,
      estado: ESTADO_VACANTE_INICIAL,
    }).run();
    tx.insert(vacanteHistorial).values({
      id: randomUUID(),
      vacanteId: id,
      accion: "CREACION",
      responsable: "Reclutador",
      detalle: `Vacante creada para el cargo '${cargo}' en el área '${area}'.`,
    }).run();

    return { success: true, mensaje: "Vacante registrada correctamente" };
  }, { behavior: "immediate" });
}

export function actualizarRequisitos(
  database: typeof db,
  input: { vacanteId: string; requisitos: string; responsable: string },
): MutationResult {
  const errores: Record<string, string> = {};
  if (!input.requisitos.trim()) errores.requisitos = "El campo requisitos es obligatorio";
  if (!input.responsable.trim()) errores.responsable = "El campo responsable es obligatorio";
  if (Object.keys(errores).length) return { success: false, errores };

  return database.transaction<MutationResult>((tx) => {
    const vacante = tx.select().from(vacantes).where(eq(vacantes.id, input.vacanteId)).get();
    if (!vacante) return { success: false, error: "La vacante no existe." };
    if (!puedeModificarRequisitos(vacante.estado)) {
      return { success: false, error: "No se puede modificar una vacante cerrada" };
    }

    const nuevos = input.requisitos.trim();
    tx.update(vacantes)
      .set({ requisitos: nuevos, updatedAt: new Date() })
      .where(eq(vacantes.id, input.vacanteId))
      .run();
    tx.insert(vacanteHistorial).values({
      id: randomUUID(),
      vacanteId: input.vacanteId,
      accion: "ACTUALIZACION_REQUISITOS",
      responsable: input.responsable.trim(),
      detalle: `Requisitos actualizados de '${vacante.requisitos}' a '${nuevos}'.`,
    }).run();

    return { success: true, mensaje: "Requisitos actualizados correctamente" };
  }, { behavior: "immediate" });
}
