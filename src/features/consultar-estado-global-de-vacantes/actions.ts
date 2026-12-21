"use server";

import { db } from "@/db";
import { vacantes, candidatos } from "@/db/schema";
import { calcularDesgloseEtapas, calcularDiasInactivo, esVacanteDetenida } from "./logic";
import type { VacanteGlobalItem } from "./types";

export type ObtenerEstadoGlobalResult =
  | { success: true; vacantes: VacanteGlobalItem[]; areasDisponibles: string[] }
  | { success: false; error: string };

export async function obtenerEstadoGlobalVacantes(): Promise<ObtenerEstadoGlobalResult> {
  try {
    const todasVacantes = db.select().from(vacantes).all();
    const todosCandidatos = db.select().from(candidatos).all();

    const activas = todasVacantes.filter((v) => v.estado === "Abierta");
    const areasSet = new Set<string>();
    todasVacantes.forEach((v) => {
      if (v.area) areasSet.add(v.area.trim());
    });

    const ahora = new Date();
    const resultado: VacanteGlobalItem[] = activas.map((v) => {
      const vacCandidatos = todosCandidatos.filter((c) => c.vacanteId === v.id);
      const desgloseEtapas = calcularDesgloseEtapas(vacCandidatos);
      const ultimaModificacion = v.updatedAt ? new Date(v.updatedAt).toISOString() : v.fechaApertura;
      const diasInactivo = calcularDiasInactivo(ultimaModificacion, ahora);
      const esDetenida = esVacanteDetenida(diasInactivo, v.estado);

      return {
        id: v.id,
        cargo: v.cargo,
        area: v.area,
        requisitos: v.requisitos,
        fechaApertura: v.fechaApertura,
        estado: v.estado,
        totalCandidatos: vacCandidatos.length,
        desgloseEtapas,
        ultimaModificacion,
        diasInactivo,
        esDetenida,
      };
    });

    return {
      success: true,
      vacantes: resultado,
      areasDisponibles: Array.from(areasSet).sort(),
    };
  } catch (error) {
    console.error("Error al obtener estado global de vacantes:", error);
    return {
      success: false,
      error: "No se pudo cargar el estado global, intente nuevamente",
    };
  }
}
