import type { FeatureManifest } from "@/features/types";
import { Users } from "lucide-react";

export const avanzarCandidatosEntreEtapasManifest: FeatureManifest = {
  slug: "avanzar-candidatos-entre-etapas",
  title: "Avanzar candidatos entre etapas",
  description: "Registro de resultados de etapas para candidatos, actualización automática de estado y trazabilidad con fecha y responsable.",
  route: "/avanzar-candidatos-entre-etapas",
  icon: Users,
  group: "Área Reclutador",
  actor: "Reclutador",
};
