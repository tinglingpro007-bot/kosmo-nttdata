import { describe, expect, it } from "vitest";
import {
  validarSecuenciaEtapa,
  verificarVacanteActiva,
  validarEntradaAvance,
  obtenerSiguienteEtapa,
} from "@/features/avanzar-candidatos-entre-etapas/logic";

describe("Avanzar Candidatos - Lógica de Negocio", () => {
  it("obtenerSiguienteEtapa retorna la etapa subsiguiente correcta", () => {
    expect(obtenerSiguienteEtapa("Postulado")).toBe("Revisión de Currículum");
    expect(obtenerSiguienteEtapa("Revisión de Currículum")).toBe("Entrevista Técnica");
    expect(obtenerSiguienteEtapa("Entrevista Técnica")).toBe("Entrevista con RRHH");
    expect(obtenerSiguienteEtapa("Entrevista con RRHH")).toBe("Contratado");
  });

  it("REQ-3.3: permite avanzar a la etapa consecutiva exacta", () => {
    const res = validarSecuenciaEtapa("Postulado", "Revisión de Currículum");
    expect(res.ok).toBe(true);
  });

  it("REQ-3.3: impide saltarse etapas (ej. de Postulado a Entrevista Técnica)", () => {
    const res = validarSecuenciaEtapa("Postulado", "Entrevista Técnica");
    expect(res.ok).toBe(false);
    expect(res.error).toContain("No se permite saltar etapas");
  });

  it("REQ-3.5: bloquea operaciones en vacantes cerradas con el mensaje exacto", () => {
    const res = verificarVacanteActiva("Cerrada");
    expect(res.ok).toBe(false);
    expect(res.error).toBe("No se pueden realizar cambios en vacantes cerradas");
  });

  it("permite operaciones en vacantes activas ('Abierta')", () => {
    const res = verificarVacanteActiva("Abierta");
    expect(res.ok).toBe(true);
  });

  it("REQ-3.1 & REQ-3.5: valida la entrada completa de avance (vacante activa, responsable y secuencia)", () => {
    const entradaValida = {
      etapaActual: "Revisión de Currículum",
      etapaDestino: "Entrevista Técnica",
      estadoVacante: "Abierta",
      responsable: "Lic. Juan Pérez",
    };
    const res = validarEntradaAvance(entradaValida);
    expect(res.ok).toBe(true);

    const entradaVacanteCerrada = {
      ...entradaValida,
      estadoVacante: "Cerrada",
    };
    const resCerrada = validarEntradaAvance(entradaVacanteCerrada);
    expect(resCerrada.ok).toBe(false);
    expect(resCerrada.error).toBe("No se pueden realizar cambios en vacantes cerradas");
  });

  it("impide avanzar si el candidato ya fue rechazado o contratado", () => {
    const resRechazado = validarSecuenciaEtapa("Rechazado", "Entrevista Técnica");
    expect(resRechazado.ok).toBe(false);

    const resContratado = validarSecuenciaEtapa("Contratado", "Contratado");
    expect(resContratado.ok).toBe(false);
  });
});
