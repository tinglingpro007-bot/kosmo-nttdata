export interface VacanteGlobalItem {
  id: string;
  cargo: string;
  area: string;
  requisitos: string;
  fechaApertura: string;
  estado: string;
  totalCandidatos: number;
  desgloseEtapas: Record<string, number>;
  ultimaModificacion?: string;
  diasInactivo: number;
  esDetenida: boolean;
}

export interface FiltrosGlobales {
  area: string;
  soloDetenidas: boolean;
}
