"use server";

import { db } from "@/db";
import { candidatos, candidatoHistorial, vacantes } from "@/db/schema";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { validarEntradaAvance, verificarVacanteActiva, obtenerSiguienteEtapa } from "./logic";

export async function avanzarEtapaCandidatoAction(formData: FormData) {
  try {
    const candidatoId = formData.get("candidatoId") as string;
    const responsable = formData.get("responsable") as string;
    const detalle = formData.get("detalle") as string;

    if (!candidatoId) {
      return { success: false, error: "Identificador de candidato no especificado." };
    }

    const candidatoList = await db.select().from(candidatos).where(eq(candidatos.id, candidatoId));
    if (candidatoList.length === 0) {
      return { success: false, error: "Candidato no encontrado." };
    }
    const candidato = candidatoList[0];

    const vacanteList = await db.select().from(vacantes).where(eq(vacantes.id, candidato.vacanteId));
    if (vacanteList.length === 0) {
      return { success: false, error: "Vacante asociada no encontrada." };
    }
    const vacante = vacanteList[0];

    const etapaActual = candidato.estado;
    const etapaSiguiente = obtenerSiguienteEtapa(etapaActual);

    const validacion = validarEntradaAvance({
      etapaActual,
      etapaDestino: etapaSiguiente,
      estadoVacante: vacante.estado,
      responsable,
    });

    if (!validacion.ok) {
      return { success: false, error: validacion.error };
    }

    await db.update(candidatos)
      .set({ estado: etapaSiguiente })
      .where(eq(candidatos.id, candidatoId));

    const historialId = `hist_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    await db.insert(candidatoHistorial).values({
      id: historialId,
      candidatoId,
      etapaAnterior: etapaActual,
      etapaNueva: etapaSiguiente,
      resultado: "Aprobado",
      fecha: new Date(),
      responsable: responsable.trim(),
      detalle: detalle ? detalle.trim() : `Avance de etapa a ${etapaSiguiente}`,
    });

    revalidatePath("/avanzar-candidatos-entre-etapas");
    return { success: true, message: `Candidato avanzado exitosamente a ${etapaSiguiente}.` };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error al avanzar etapa del candidato.";
    return { success: false, error: message };
  }
}

export async function rechazarCandidatoAction(formData: FormData) {
  try {
    const candidatoId = formData.get("candidatoId") as string;
    const responsable = formData.get("responsable") as string;
    const detalle = formData.get("detalle") as string;

    if (!candidatoId) {
      return { success: false, error: "Identificador de candidato no especificado." };
    }

    const candidatoList = await db.select().from(candidatos).where(eq(candidatos.id, candidatoId));
    if (candidatoList.length === 0) {
      return { success: false, error: "Candidato no encontrado." };
    }
    const candidato = candidatoList[0];

    const vacanteList = await db.select().from(vacantes).where(eq(vacantes.id, candidato.vacanteId));
    if (vacanteList.length === 0) {
      return { success: false, error: "Vacante asociada no encontrada." };
    }
    const vacante = vacanteList[0];

    const checkVacante = verificarVacanteActiva(vacante.estado);
    if (!checkVacante.ok) {
      return { success: false, error: checkVacante.error };
    }

    if (!responsable || !responsable.trim()) {
      return { success: false, error: "El campo responsable es obligatorio para registrar el rechazo." };
    }

    if (candidato.estado === "Rechazado") {
      return { success: false, error: "El candidato ya se encuentra rechazado." };
    }

    const etapaActual = candidato.estado;

    await db.update(candidatos)
      .set({ estado: "Rechazado" })
      .where(eq(candidatos.id, candidatoId));

    const historialId = `hist_rej_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    await db.insert(candidatoHistorial).values({
      id: historialId,
      candidatoId,
      etapaAnterior: etapaActual,
      etapaNueva: "Rechazado",
      resultado: "Rechazado",
      fecha: new Date(),
      responsable: responsable.trim(),
      detalle: detalle ? detalle.trim() : "Candidato rechazado en etapa actual.",
    });

    revalidatePath("/avanzar-candidatos-entre-etapas");
    return { success: true, message: "Candidato marcado como rechazado correctamente." };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error al rechazar candidato.";
    return { success: false, error: message };
  }
}
