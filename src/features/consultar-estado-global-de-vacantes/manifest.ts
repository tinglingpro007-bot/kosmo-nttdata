import { BarChart3 } from "lucide-react";
import type { FeatureManifest } from "@/features/types";

export const consultarEstadoGlobalManifest: FeatureManifest = {
  slug: "consultar-estado-global-de-vacantes",
  title: "Consultar estado global de vacantes",
  description: "Panorama completo de vacantes activas, desglose de candidatos por etapa y alertas de procesos detenidos.",
  route: "/consultar-estado-global-de-vacantes",
  icon: BarChart3,
  group: "Área Responsable de RRHH",
  actor: "Responsable de RRHH",
};
