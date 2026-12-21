import { desc } from "drizzle-orm";

import { PageHeader } from "@/components/ui/page-header";
import { Alert } from "@/components/ui/alert";
import { db } from "@/db";
import { candidatos, vacanteHistorial, vacantes } from "@/db/schema";
import { VacanteWorkspace } from "@/features/publicar-vacantes-con-requisitos/components/VacanteWorkspace";
import type {
  CandidatoView,
  HistorialView,
  VacanteView,
} from "@/features/publicar-vacantes-con-requisitos/types";

export default async function PublicarVacantesPage() {
  try {
    return await renderVacantes();
  } catch (error) {
    console.error("Error al consultar vacantes:", error);
    return (
      <div className="d-flex flex-column gap-4">
        <PageHeader title="Publicar vacantes con requisitos" />
        <Alert variant="danger" title="No se pudieron cargar las vacantes">
          Vuelve a cargar la página para intentarlo nuevamente.
        </Alert>
      </div>
    );
  }
}

async function renderVacantes() {
  const [filasVacantes, filasCandidatos, filasHistorial] = await Promise.all([
    db.select().from(vacantes).orderBy(desc(vacantes.createdAt)),
    db.select().from(candidatos).orderBy(desc(candidatos.createdAt)),
    db.select().from(vacanteHistorial).orderBy(desc(vacanteHistorial.fecha)),
  ]);

  const vistaVacantes: VacanteView[] = filasVacantes.map((v) => ({
    id: v.id,
    cargo: v.cargo,
    area: v.area,
    requisitos: v.requisitos,
    fechaApertura: v.fechaApertura,
    estado: v.estado,
    createdAt: v.createdAt.toISOString(),
  }));

  const vistaCandidatos: CandidatoView[] = filasCandidatos.map((c) => ({
    id: c.id,
    nombre: c.nombre,
    email: c.email,
    telefono: c.telefono,
    vacanteId: c.vacanteId,
    estado: c.estado,
    createdAt: c.createdAt.toISOString(),
  }));

  const vistaHistorial: HistorialView[] = filasHistorial.map((h) => ({
    id: h.id,
    vacanteId: h.vacanteId,
    accion: h.accion,
    fecha: h.fecha.toISOString(),
    responsable: h.responsable,
    detalle: h.detalle,
  }));

  return (
    <div className="d-flex flex-column gap-4">
      <PageHeader
        title="Publicar vacantes con requisitos"
        description="Registra vacantes, vincula candidatos y consulta el estado del proceso de selección."
      />
      <VacanteWorkspace
        vacantes={vistaVacantes}
        candidatos={vistaCandidatos}
        historial={vistaHistorial}
      />
    </div>
  );
}
