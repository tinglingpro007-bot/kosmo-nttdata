import type { FeatureGroup, FeatureManifest } from "@/features/types";

import { publicarVacantesConRequisitosManifest } from "@/features/publicar-vacantes-con-requisitos/manifest";

export const features: FeatureManifest[] = [publicarVacantesConRequisitosManifest];

export const featureGroups: FeatureGroup[] = [
  {
    label: "Área Reclutador",
    features: [publicarVacantesConRequisitosManifest],
  },
];
