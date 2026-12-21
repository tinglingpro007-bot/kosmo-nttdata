import { UserPlus } from "lucide-react";
import type { FeatureManifest } from "@/features/types";

export const registrarCandidatosManifest: FeatureManifest = {
  slug: "registrar-candidatos-a-vacantes",
  title: "Registrar candidatos a vacantes",
  description: "Vincula candidatos a vacantes y consulta sus postulaciones.",
  route: "/registrar-candidatos-a-vacantes",
  icon: UserPlus,
  group: "Área Reclutador",
  actor: "Reclutador",
};
