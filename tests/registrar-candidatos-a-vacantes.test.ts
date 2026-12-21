import { describe, expect, it } from "vitest";

import { validarVacanteParaPostulacion, yaTienePostulacion } from "@/features/registrar-candidatos-a-vacantes/logic";
import { soloVacantesAbiertas } from "@/domain/vacantes";

describe("soloVacantesAbiertas", () => {
  it("ofrece únicamente vacantes abiertas", () => {
    // Arrange
    const vacantes = [{ id: "a", estado: "Abierta" }, { id: "c", estado: "Cerrada" }];
    // Act
    const result = soloVacantesAbiertas(vacantes);
    // Assert
    expect(result).toEqual([{ id: "a", estado: "Abierta" }]);
  });

  it("devuelve una lista vacía si no hay vacantes abiertas", () => {
    // Arrange
    const vacantes = [{ id: "c", estado: "Cerrada" }];
    // Act
    const result = soloVacantesAbiertas(vacantes);
    // Assert
    expect(result).toEqual([]);
  });
});

const vacante = { estado: "Abierta", cargo: "Analista", area: "Tecnología", fechaApertura: "2026-01-01" };

describe("validarVacanteParaPostulacion", () => {
  it("acepta una vacante abierta con los datos necesarios", () => {
    // Arrange
    const seleccionada = { ...vacante };
    // Act
    const result = validarVacanteParaPostulacion(seleccionada);
    // Assert
    expect(result.ok).toBe(true);
  });

  it("rechaza una vacante cerrada", () => {
    // Arrange
    const seleccionada = { ...vacante, estado: "Cerrada" };
    // Act
    const result = validarVacanteParaPostulacion(seleccionada);
    // Assert
    expect(result.errores.estado).toContain("cerrada");
  });

  it("indica todos los datos de vacante faltantes", () => {
    // Arrange
    const seleccionada = { ...vacante, cargo: " ", fechaApertura: "" };
    // Act
    const result = validarVacanteParaPostulacion(seleccionada);
    // Assert
    expect(Object.keys(result.errores)).toEqual(["cargo", "fechaApertura"]);
  });

  it("indica cuando falta el área", () => {
    // Arrange
    const seleccionada = { ...vacante, area: "  " };
    // Act
    const result = validarVacanteParaPostulacion(seleccionada);
    // Assert
    expect(result.errores.area).toContain("área solicitante");
  });
});

describe("yaTienePostulacion", () => {
  it("identifica un correo existente sin distinguir espacios ni mayúsculas", () => {
    // Arrange
    const existentes = [{ email: " Persona@correo.com " }];
    // Act
    const result = yaTienePostulacion("persona@correo.com", existentes);
    // Assert
    expect(result).toBe(true);
  });

  it("permite un correo diferente o una lista vacía", () => {
    // Arrange
    const existentes = [{ email: "otra@correo.com" }];
    // Act
    const result = yaTienePostulacion("persona@correo.com", existentes);
    // Assert
    expect(result).toBe(false);
    expect(yaTienePostulacion("persona@correo.com", [])).toBe(false);
  });
});
