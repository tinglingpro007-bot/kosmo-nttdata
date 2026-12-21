export interface VacancyView {
  id: string;
  cargo: string;
  area: string;
  fechaApertura: string;
  estado: string;
}

export interface ApplicationView {
  id: string;
  nombre: string;
  email: string;
  telefono: string | null;
  estado: string;
  vacanteId: string;
  createdAt: string;
  vacante: VacancyView | null;
}
