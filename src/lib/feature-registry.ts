import type { FeatureGroup, FeatureManifest } from "@/features/types";

import { publicarVacantesConRequisitosManifest } from "@/features/publicar-vacantes-con-requisitos/manifest";
import { registrarCandidatosManifest } from "@/features/registrar-candidatos-a-vacantes/manifest";
import { consultarEstadoGlobalManifest } from "@/features/consultar-estado-global-de-vacantes/manifest";
import { avanzarCandidatosEntreEtapasManifest } from "@/features/avanzar-candidatos-entre-etapas/manifest";

export const features: FeatureManifest[] = [
  publicarVacantesConRequisitosManifest,
  registrarCandidatosManifest,
  consultarEstadoGlobalManifest,
  avanzarCandidatosEntreEtapasManifest,
];

export const featureGroups: FeatureGroup[] = [
  {
    label: "Área Reclutador",
    features: [publicarVacantesConRequisitosManifest, registrarCandidatosManifest, avanzarCandidatosEntreEtapasManifest],
  },
  {
    label: "Área Responsable de RRHH",
    features: [consultarEstadoGlobalManifest],
  },
];
