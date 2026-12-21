export interface VacanteView {
  id: string;
  cargo: string;
  area: string;
  requisitos: string;
  fechaApertura: string;
  estado: string;
  createdAt: string;
}

export interface CandidatoView {
  id: string;
  nombre: string;
  email: string;
  telefono: string | null;
  vacanteId: string;
  estado: string;
  createdAt: string;
}

export interface HistorialView {
  id: string;
  vacanteId: string;
  accion: string;
  fecha: string;
  responsable: string;
  detalle: string | null;
}

export interface ActualizarRequisitosInput {
  vacanteId: string;
  requisitos: string;
  responsable: string;
}

export type CrearVacanteResultado =
  | { success: true; mensaje: string }
  | {
      success: false;
      error?: string;
      errores?: Record<string, string>;
      requiereConfirmacion?: boolean;
    };

export type ActualizarRequisitosResultado =
  | { success: true; mensaje: string }
  | { success: false; error?: string; errores?: Record<string, string> };

export type RegistrarCandidatoResultado =
  | { success: true; mensaje: string }
  | { success: false; error?: string; errores?: Record<string, string> };
