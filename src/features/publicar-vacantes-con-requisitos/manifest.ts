import { Briefcase } from "lucide-react";

import type { FeatureManifest } from "@/features/types";

export const publicarVacantesConRequisitosManifest: FeatureManifest = {
  slug: "publicar-vacantes-con-requisitos",
  title: "Publicar vacantes con requisitos",
  description:
    "Registra vacantes con requisitos, vincula candidatos y consulta el estado del proceso de selección.",
  route: "/publicar-vacantes-con-requisitos",
  icon: Briefcase,
  group: "Área Reclutador",
  actor: "Reclutador",
};
