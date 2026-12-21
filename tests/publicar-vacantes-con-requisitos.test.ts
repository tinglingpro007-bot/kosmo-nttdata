import { describe, expect, it } from "vitest";

import {
  esDuplicadoPotencial,
  esFechaValida,
  filtrarPorArea,
  puedeModificarRequisitos,
  validarCandidato,
  validarVacante,
} from "@/features/publicar-vacantes-con-requisitos/logic";

describe("validarVacante", () => {
  it("acepta datos completos", () => {
    // Arrange
    const input = {
      cargo: "Analista de Sistemas",
      area: "Tecnología",
      requisitos: "Inglés intermedio, 3 años de experiencia",
      fechaApertura: "2025-03-01",
    };

    // Act
    const resultado = validarVacante(input);

    // Assert
    expect(resultado.ok).toBe(true);
    expect(resultado.errores).toEqual({});
  });

  it("rechaza cuando falta el área solicitante", () => {
    // Arrange
    const input = {
      cargo: "Analista de Sistemas",
      area: "",
      requisitos: "Inglés intermedio",
      fechaApertura: "2025-03-01",
    };

    // Act
    const resultado = validarVacante(input);

    // Assert
    expect(resultado.ok).toBe(false);
    expect(resultado.errores.area).toBe("El campo área solicitante es obligatorio");
  });

  it("rechaza cuando falta la fecha de apertura", () => {
    // Arrange
    const input = {
      cargo: "Analista de Sistemas",
      area: "Tecnología",
      requisitos: "Inglés intermedio",
      fechaApertura: "",
    };

    // Act
    const resultado = validarVacante(input);

    // Assert
    expect(resultado.ok).toBe(false);
    expect(resultado.errores.fechaApertura).toBe(
      "El campo fecha de apertura es obligatorio",
    );
  });

  it("rechaza cuando falta el cargo", () => {
    // Arrange
    const input = {
      cargo: "",
      area: "Tecnología",
      requisitos: "Inglés intermedio",
      fechaApertura: "2025-03-01",
    };

    // Act
    const resultado = validarVacante(input);

    // Assert
    expect(resultado.errores.cargo).toBe("El campo cargo es obligatorio");
  });

  it("rechaza cuando faltan los requisitos", () => {
    // Arrange
    const input = {
      cargo: "Analista de Sistemas",
      area: "Tecnología",
      requisitos: "",
      fechaApertura: "2025-03-01",
    };

    // Act
    const resultado = validarVacante(input);

    // Assert
    expect(resultado.errores.requisitos).toBe("El campo requisitos es obligatorio");
  });

  it("rechaza una fecha con formato inválido", () => {
    // Arrange
    const input = {
      cargo: "Analista de Sistemas",
      area: "Tecnología",
      requisitos: "Inglés intermedio",
      fechaApertura: "01-03-2025",
    };

    // Act
    const resultado = validarVacante(input);

    // Assert
    expect(resultado.ok).toBe(false);
    expect(resultado.errores.fechaApertura).toBe("La fecha de apertura no es válida");
  });

  it("ignora los espacios en blanco al validar campos obligatorios", () => {
    // Arrange
    const input = {
      cargo: "   ",
      area: "Tecnología",
      requisitos: "Inglés intermedio",
      fechaApertura: "2025-03-01",
    };

    // Act
    const resultado = validarVacante(input);

    // Assert
    expect(resultado.errores.cargo).toBe("El campo cargo es obligatorio");
  });
});

describe("esFechaValida", () => {
  it("acepta una fecha real en formato ISO", () => {
    // Arrange & Act
    const valida = esFechaValida("2025-03-01");
    const invalida = esFechaValida("2025-02-30");

    // Assert
    expect(valida).toBe(true);
    expect(invalida).toBe(false);
  });
});

describe("esDuplicadoPotencial", () => {
  const existentes = [
    { cargo: "Analista de Sistemas", area: "Tecnología", estado: "Abierta" },
    { cargo: "Diseñador UX", area: "Tecnología", estado: "Abierta" },
  ];

  it("detecta un duplicado abierto con el mismo cargo y área", () => {
    // Arrange & Act
    const duplicado = esDuplicadoPotencial(
      { cargo: "Analista de Sistemas", area: "Tecnología" },
      existentes,
    );

    // Assert
    expect(duplicado).toBe(true);
  });

  it("no detecta duplicado si el área es distinta", () => {
    // Arrange & Act
    const duplicado = esDuplicadoPotencial(
      { cargo: "Analista de Sistemas", area: "Finanzas" },
      existentes,
    );

    // Assert
    expect(duplicado).toBe(false);
  });

  it("no detecta duplicado si la vacante existente está cerrada", () => {
    // Arrange
    const cerradas = [
      { cargo: "Analista de Sistemas", area: "Tecnología", estado: "Cerrada" },
    ];

    // Act
    const duplicado = esDuplicadoPotencial(
      { cargo: "Analista de Sistemas", area: "Tecnología" },
      cerradas,
    );

    // Assert
    expect(duplicado).toBe(false);
  });

  it("compara cargo y área sin distinguir mayúsculas", () => {
    // Arrange & Act
    const duplicado = esDuplicadoPotencial(
      { cargo: "analista de sistemas", area: "tecnología" },
      existentes,
    );

    // Assert
    expect(duplicado).toBe(true);
  });
});

describe("puedeModificarRequisitos", () => {
  it("permite modificar una vacante abierta", () => {
    // Arrange & Act
    const permitido = puedeModificarRequisitos("Abierta");

    // Assert
    expect(permitido).toBe(true);
  });

  it("no permite modificar una vacante cerrada", () => {
    // Arrange & Act
    const permitido = puedeModificarRequisitos("Cerrada");

    // Assert
    expect(permitido).toBe(false);
  });
});

describe("validarCandidato", () => {
  it("acepta datos completos", () => {
    // Arrange
    const input = {
      nombre: "María López",
      email: "maria@correo.com",
      vacanteId: "v1",
    };

    // Act
    const resultado = validarCandidato(input);

    // Assert
    expect(resultado.ok).toBe(true);
  });

  it("rechaza cuando no se selecciona una vacante", () => {
    // Arrange
    const input = { nombre: "María López", email: "maria@correo.com", vacanteId: "" };

    // Act
    const resultado = validarCandidato(input);

    // Assert
    expect(resultado.ok).toBe(false);
    expect(resultado.errores.vacanteId).toBe("Debe seleccionar una vacante");
  });

  it("rechaza un correo con formato inválido", () => {
    // Arrange
    const input = { nombre: "María López", email: "no-es-un-correo", vacanteId: "v1" };

    // Act
    const resultado = validarCandidato(input);

    // Assert
    expect(resultado.ok).toBe(false);
    expect(resultado.errores.email).toBe("El campo correo no es válido");
  });
});

describe("filtrarPorArea", () => {
  const vacantes = [
    { id: "1", area: "Tecnología" },
    { id: "2", area: "Finanzas" },
  ];

  it("muestra únicamente las vacantes del área seleccionada", () => {
    // Arrange & Act
    const resultado = filtrarPorArea(vacantes, "Tecnología");

    // Assert
    expect(resultado).toEqual([{ id: "1", area: "Tecnología" }]);
  });

  it("retorna una lista vacía para un área inexistente", () => {
    // Arrange & Act
    const resultado = filtrarPorArea(vacantes, "Marketing");

    // Assert
    expect(resultado).toEqual([]);
  });

  it("retorna todas las vacantes cuando no hay área seleccionada", () => {
    // Arrange & Act
    const resultado = filtrarPorArea(vacantes, "");

    // Assert
    expect(resultado).toHaveLength(2);
  });
});
