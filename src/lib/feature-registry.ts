import type { FeatureGroup, FeatureManifest } from "@/features/types";

import { publicarVacantesConRequisitosManifest } from "@/features/publicar-vacantes-con-requisitos/manifest";
import { registrarCandidatosManifest } from "@/features/registrar-candidatos-a-vacantes/manifest";

export const features: FeatureManifest[] = [publicarVacantesConRequisitosManifest, registrarCandidatosManifest];

export const featureGroups: FeatureGroup[] = [
  {
    label: "Área Reclutador",
    features: [publicarVacantesConRequisitosManifest, registrarCandidatosManifest],
  },
];
