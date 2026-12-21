import { db } from "@/db";
import { vacantes, candidatos, candidatoHistorial } from "@/db/schema";
import { desc } from "drizzle-orm";
import { CandidateWorkflowWorkspace } from "@/features/avanzar-candidatos-entre-etapas/components/CandidateWorkflowWorkspace";
import { PageHeader } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function AvanzarCandidatosEtapasPage() {
  const existingVacantes = await db.select().from(vacantes);
  if (existingVacantes.length === 0) {
    const vId = `vac_${Date.now()}`;
    await db.insert(vacantes).values({
      id: vId,
      cargo: "Desarrollador Full Stack Senior",
      area: "Tecnología",
      requisitos: "React, Node.js, TypeScript, Drizzle ORM",
      fechaApertura: "2025-01-10",
      estado: "Abierta",
    });

    await db.insert(candidatos).values([
      {
        id: `cand_${Date.now()}_1`,
        nombre: "Carlos Mendoza",
        email: "carlos.mendoza@ejemplo.com",
        telefono: "+54911223344",
        vacanteId: vId,
        estado: "Postulado",
      },
      {
        id: `cand_${Date.now()}_2`,
        nombre: "Ana Sofía Rivas",
        email: "ana.rivas@ejemplo.com",
        telefono: "+54911556677",
        vacanteId: vId,
        estado: "Revisión de Currículum",
      },
    ]);
  }

  const allVacantes = await db.select().from(vacantes);
  const allCandidatos = await db.select().from(candidatos);
  const allHistorial = await db.select().from(candidatoHistorial).orderBy(desc(candidatoHistorial.fecha));

  const vacantesConCandidatos = allVacantes.map((v) => {
    const cList = allCandidatos
      .filter((c) => c.vacanteId === v.id)
      .map((c) => ({
        ...c,
        vacanteCargo: v.cargo,
        vacanteArea: v.area,
        vacanteEstado: v.estado,
        historial: allHistorial.filter((h) => h.candidatoId === c.id),
      }));

    return {
      ...v,
      candidatos: cList,
    };
  });

  return (
    <div className="container-fluid py-4">
      <PageHeader
        title="Avanzar candidatos entre etapas"
        description="Gestión de resultados de etapas, avance secuencial automatizado, rechazos y trazabilidad con fecha y responsable."
      />

      <CandidateWorkflowWorkspace
        vacantes={vacantesConCandidatos}
        historialGeneral={allHistorial}
      />
    </div>
  );
}
