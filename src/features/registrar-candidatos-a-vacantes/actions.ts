"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { registrarCandidato, type RegistrationResult } from "@/db/candidate-registration";
import type { CandidatoInput } from "@/domain/candidatos";

export async function registrarCandidatoAction(input: CandidatoInput): Promise<RegistrationResult> {
  try {
    const result = registrarCandidato(db, input);
    if (result.success) {
      revalidatePath("/registrar-candidatos-a-vacantes");
      revalidatePath("/publicar-vacantes-con-requisitos");
    }
    return result;
  } catch (error) {
    console.error("Error al registrar candidato:", error);
    return { success: false, error: "No se pudo guardar la postulación. Inténtalo nuevamente." };
  }
}
