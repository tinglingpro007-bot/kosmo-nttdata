import { PageHeader } from "@/components/ui/page-header";
import { obtenerEstadoGlobalVacantes } from "@/features/consultar-estado-global-de-vacantes/actions";
import { GlobalVacanciesWorkspace } from "@/features/consultar-estado-global-de-vacantes/components/GlobalVacanciesWorkspace";

export default async function ConsultarEstadoGlobalPage() {
  const resultado = await obtenerEstadoGlobalVacantes();
  const vacantes = resultado.success ? resultado.vacantes : [];
  const areas = resultado.success ? resultado.areasDisponibles : [];

  return (
    <div className="d-flex flex-column gap-4">
      <PageHeader
        title="Consultar estado global de vacantes"
        description="Panorama consolidado de vacantes activas, desglose de candidatos por etapa y alertas de procesos detenidos."
      />
      <GlobalVacanciesWorkspace initialVacantes={vacantes} initialAreas={areas} />
    </div>
  );
}
