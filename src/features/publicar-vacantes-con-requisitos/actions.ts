"use server";

import { randomUUID } from "node:crypto";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";

import { db } from "@/db";
import { candidatos, vacanteHistorial, vacantes } from "@/db/schema";
import {
  ESTADO_CANDIDATO_INICIAL,
  validarCandidato,
  type CandidatoInput,
} from "@/domain/candidatos";
import {
  ESTADO_VACANTE_INICIAL,
  esDuplicadoPotencial,
  puedeModificarRequisitos,
  validarVacante,
  type VacanteInput,
} from "@/domain/vacantes";

import type {
  ActualizarRequisitosInput,
  ActualizarRequisitosResultado,
  CrearVacanteResultado,
  RegistrarCandidatoResultado,
} from "./types";

const RUTA = "/publicar-vacantes-con-requisitos";

export async function crearVacanteAction(
  input: VacanteInput,
  force = false,
): Promise<CrearVacanteResultado> {
  const validacion = validarVacante(input);
  if (!validacion.ok) {
    return { success: false, errores: validacion.errores };
  }

  if (!force) {
    const abiertas = await db
      .select()
      .from(vacantes)
      .where(eq(vacantes.estado, "Abierta"));

    if (esDuplicadoPotencial({ cargo: input.cargo, area: input.area }, abiertas)) {
      return {
        success: false,
        requiereConfirmacion: true,
        error:
          "Ya existe una vacante abierta con el mismo cargo y área. ¿Desea continuar?",
      };
    }
  }

  const id = randomUUID();
  const cargo = input.cargo.trim();
  const area = input.area.trim();

  await db.insert(vacantes).values({
    id,
    cargo,
    area,
    requisitos: input.requisitos.trim(),
    fechaApertura: input.fechaApertura,
    estado: ESTADO_VACANTE_INICIAL,
  });

  await db.insert(vacanteHistorial).values({
    id: randomUUID(),
    vacanteId: id,
    accion: "CREACION",
    responsable: "Reclutador",
    detalle: `Vacante creada para el cargo '${cargo}' en el área '${area}'.`,
  });

  revalidatePath(RUTA);
  return { success: true, mensaje: "Vacante registrada correctamente" };
}

export async function actualizarRequisitosAction(
  input: ActualizarRequisitosInput,
): Promise<ActualizarRequisitosResultado> {
  if (!input.requisitos.trim()) {
    return {
      success: false,
      errores: { requisitos: "El campo requisitos es obligatorio" },
    };
  }
  if (!input.responsable.trim()) {
    return {
      success: false,
      errores: { responsable: "El campo responsable es obligatorio" },
    };
  }

  const [vacante] = await db
    .select()
    .from(vacantes)
    .where(eq(vacantes.id, input.vacanteId));

  if (!vacante) {
    return { success: false, error: "La vacante no existe." };
  }
  if (!puedeModificarRequisitos(vacante.estado)) {
    return { success: false, error: "No se puede modificar una vacante cerrada" };
  }

  const anteriores = vacante.requisitos;
  const nuevos = input.requisitos.trim();

  await db
    .update(vacantes)
    .set({ requisitos: nuevos, updatedAt: new Date() })
    .where(eq(vacantes.id, input.vacanteId));

  await db.insert(vacanteHistorial).values({
    id: randomUUID(),
    vacanteId: input.vacanteId,
    accion: "ACTUALIZACION_REQUISITOS",
    responsable: input.responsable.trim(),
    detalle: `Requisitos actualizados de '${anteriores}' a '${nuevos}'.`,
  });

  revalidatePath(RUTA);
  return { success: true, mensaje: "Requisitos actualizados correctamente" };
}

export async function registrarCandidatoAction(
  input: CandidatoInput,
): Promise<RegistrarCandidatoResultado> {
  const validacion = validarCandidato(input);
  if (!validacion.ok) {
    return { success: false, errores: validacion.errores };
  }

  const [vacante] = await db
    .select()
    .from(vacantes)
    .where(eq(vacantes.id, input.vacanteId));

  if (!vacante) {
    return { success: false, error: "La vacante seleccionada no existe." };
  }
  if (vacante.estado !== "Abierta") {
    return { success: false, error: "La vacante seleccionada no está abierta." };
  }

  await db.insert(candidatos).values({
    id: randomUUID(),
    nombre: input.nombre.trim(),
    email: input.email.trim(),
    telefono: input.telefono?.trim() ? input.telefono.trim() : null,
    vacanteId: input.vacanteId,
    estado: ESTADO_CANDIDATO_INICIAL,
  });

  revalidatePath(RUTA);
  return { success: true, mensaje: "Candidato registrado correctamente" };
}
