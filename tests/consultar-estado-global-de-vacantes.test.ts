import { describe, expect, it } from "vitest";
import {
  calcularDiasInactivo,
  esVacanteDetenida,
  calcularDesgloseEtapas,
  filtrarVacantesGlobales,
} from "@/features/consultar-estado-global-de-vacantes/logic";
import type { VacanteGlobalItem } from "@/features/consultar-estado-global-de-vacantes/types";

describe("calcularDiasInactivo", () => {
  it("calcula correctamente los días transcurridos desde la fecha de modificación", () => {
    const hoy = new Date("2025-06-15T00:00:00Z");
    const hace15Dias = "2025-05-31T00:00:00Z";
    const dias = calcularDiasInactivo(hace15Dias, hoy);
    expect(dias).toBe(15);
  });

  it("retorna 0 si la fecha es inválida", () => {
    expect(calcularDiasInactivo("fecha-invalida")).toBe(0);
  });
});

describe("esVacanteDetenida", () => {
  it("retorna true si la vacante está abierta y tiene más de 14 días inactiva", () => {
    expect(esVacanteDetenida(15, "Abierta")).toBe(true);
  });

  it("retorna false si la vacante tiene 14 días o menos inactiva", () => {
    expect(esVacanteDetenida(10, "Abierta")).toBe(false);
  });

  it("retorna false si la vacante está cerrada aunque tenga mucha inactividad", () => {
    expect(esVacanteDetenida(30, "Cerrada")).toBe(false);
  });
});

describe("calcularDesgloseEtapas", () => {
  it("cuenta correctamente los candidatos distribuidos en cada etapa", () => {
    const candidatos = [
      { estado: "Postulado" },
      { estado: "Postulado" },
      { estado: "Entrevista" },
      { estado: "Contratado" },
    ];
    const desglose = calcularDesgloseEtapas(candidatos);
    expect(desglose["Postulado"]).toBe(2);
    expect(desglose["Entrevista"]).toBe(1);
    expect(desglose["Contratado"]).toBe(1);
    expect(desglose["Prueba técnica"]).toBe(0);
    expect(desglose["Rechazado"]).toBe(0);
  });
});

describe("filtrarVacantesGlobales", () => {
  const vacantesMock: VacanteGlobalItem[] = [
    {
      id: "1",
      cargo: "Desarrollador Senior",
      area: "Tecnología",
      requisitos: "TS/React",
      fechaApertura: "2025-01-01",
      estado: "Abierta",
      totalCandidatos: 3,
      desgloseEtapas: { Postulado: 3 },
      diasInactivo: 16,
      esDetenida: true,
    },
    {
      id: "2",
      cargo: "Analista Financiero",
      area: "Finanzas",
      requisitos: "Excel avanzado",
      fechaApertura: "2025-01-02",
      estado: "Abierta",
      totalCandidatos: 1,
      desgloseEtapas: { Entrevista: 1 },
      diasInactivo: 5,
      esDetenida: false,
    },
    {
      id: "3",
      cargo: "Gerente Comercial",
      area: "Comercial",
      requisitos: "Liderazgo",
      fechaApertura: "2025-01-03",
      estado: "Cerrada", // Cerrada debe excluirse
      totalCandidatos: 5,
      desgloseEtapas: { Contratado: 1 },
      diasInactivo: 20,
      esDetenida: false,
    },
  ];

  it("muestra únicamente vacantes activas (Abiertas)", () => {
    const resultado = filtrarVacantesGlobales(vacantesMock, { area: "", soloDetenidas: false });
    expect(resultado).toHaveLength(2);
    expect(resultado.every((v) => v.estado === "Abierta")).toBe(true);
  });

  it("filtra por área solicitante correctamente", () => {
    const resultado = filtrarVacantesGlobales(vacantesMock, { area: "Tecnología", soloDetenidas: false });
    expect(resultado).toHaveLength(1);
    expect(resultado[0].cargo).toBe("Desarrollador Senior");
  });

  it("filtra por procesos detenidos cuando soloDetenidas es true", () => {
    const resultado = filtrarVacantesGlobales(vacantesMock, { area: "", soloDetenidas: true });
    expect(resultado).toHaveLength(1);
    expect(resultado[0].id).toBe("1");
  });

  it("filtra por área y estado detenido simultáneamente (Filtro complejo REQ-4.6)", () => {
    const resultado = filtrarVacantesGlobales(vacantesMock, { area: "Finanzas", soloDetenidas: true });
    expect(resultado).toHaveLength(0); // Finanzas no está detenida

    const resultadoTec = filtrarVacantesGlobales(vacantesMock, { area: "Tecnología", soloDetenidas: true });
    expect(resultadoTec).toHaveLength(1);
    expect(resultadoTec[0].cargo).toBe("Desarrollador Senior");
  });
});
