import { desc } from "drizzle-orm";
import { PageHeader } from "@/components/ui/page-header";
import { db } from "@/db";
import { candidatos, vacantes } from "@/db/schema";
import { ApplicationsWorkspace } from "@/features/registrar-candidatos-a-vacantes/components/ApplicationsWorkspace";
import type { ApplicationView, VacancyView } from "@/features/registrar-candidatos-a-vacantes/types";

export default async function RegistrarCandidatosPage() {
  const vacancyRows = await db.select().from(vacantes).orderBy(desc(vacantes.createdAt));
  const candidateRows = await db.select().from(candidatos).orderBy(desc(candidatos.createdAt));
  const vacancies: VacancyView[] = vacancyRows.map((v) => ({ id: v.id, cargo: v.cargo, area: v.area, fechaApertura: v.fechaApertura, estado: v.estado }));
  const applications: ApplicationView[] = candidateRows.map((c) => ({
    id: c.id, nombre: c.nombre, email: c.email, telefono: c.telefono, estado: c.estado,
    vacanteId: c.vacanteId, createdAt: c.createdAt.toISOString(),
    vacante: vacancies.find((v) => v.id === c.vacanteId) ?? null,
  }));

  return <div className="d-flex flex-column gap-4">
    <PageHeader title="Registrar candidatos a vacantes" description="Vincula candidatos y consulta el estado de cada postulación." />
    <ApplicationsWorkspace vacantes={vacancies} postulaciones={applications} />
  </div>;
}
