"use server";

import { revalidatePath } from "next/cache";

import { db } from "@/db";
import { registrarCandidato } from "@/db/candidate-registration";
import { actualizarRequisitos, crearVacante } from "@/db/vacancy-management";
import type { CandidatoInput } from "@/domain/candidatos";
import type { VacanteInput } from "@/domain/vacantes";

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
  try {
    const result = crearVacante(db, input, force);
    if (result.success) {
      revalidatePath(RUTA);
      revalidatePath("/registrar-candidatos-a-vacantes");
    }
    return result;
  } catch (error) {
    console.error("Error al registrar vacante:", error);
    return { success: false, error: "No se pudo registrar la vacante. Inténtalo nuevamente." };
  }
}

export async function actualizarRequisitosAction(
  input: ActualizarRequisitosInput,
): Promise<ActualizarRequisitosResultado> {
  try {
    const result = actualizarRequisitos(db, input);
    if (result.success) {
      revalidatePath(RUTA);
      revalidatePath("/registrar-candidatos-a-vacantes");
    }
    return result;
  } catch (error) {
    console.error("Error al actualizar requisitos:", error);
    return { success: false, error: "No se pudieron actualizar los requisitos. Inténtalo nuevamente." };
  }
}

export async function registrarCandidatoAction(
  input: CandidatoInput,
): Promise<RegistrarCandidatoResultado> {
  try {
    const result = registrarCandidato(db, input);
    if (result.success) {
      revalidatePath(RUTA);
      revalidatePath("/registrar-candidatos-a-vacantes");
    }
    return result;
  } catch (error) {
    console.error("Error al registrar candidato:", error);
    return { success: false, error: "No se pudo guardar la postulación. Inténtalo nuevamente." };
  }
}
