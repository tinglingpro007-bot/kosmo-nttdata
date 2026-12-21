import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";

import { syncSchema } from "@/db";
import * as schema from "@/db/schema";
import { registrarCandidato } from "@/db/candidate-registration";

function prepare() {
  const sqlite = new Database(":memory:");
  syncSchema(sqlite, schema);
  const database = drizzle(sqlite, { schema });
  database.insert(schema.vacantes).values([
    { id: "analista", cargo: "Analista", area: "Tecnología", requisitos: "Experiencia", fechaApertura: "2026-01-01" },
    { id: "desarrollador", cargo: "Desarrollador", area: "Tecnología", requisitos: "Experiencia", fechaApertura: "2026-01-01" },
    { id: "cerrada", cargo: "Cerrada", area: "Tecnología", requisitos: "Experiencia", fechaApertura: "2026-01-01", estado: "Cerrada" },
  ]).run();
  return { sqlite, database };
}

describe("registro con SQLite", () => {
  it.each(["analista", "desarrollador"])("registra la postulación en la vacante %s", (vacanteId) => {
    // Arrange
    const { sqlite, database } = prepare();
    try {
      // Act
      const result = registrarCandidato(database, { nombre: "Ana", email: "ana@example.com", vacanteId });
      const records = database.select().from(schema.candidatos).all();
      // Assert
      expect(result.success).toBe(true);
      expect(records).toHaveLength(1);
      expect(records[0].vacanteId).toBe(vacanteId);
    } finally {
      sqlite.close();
    }
  });

  it("guarda una postulación vinculada y bloquea un segundo registro del mismo candidato", () => {
    // Arrange
    const { sqlite, database } = prepare();
    const input = { nombre: "Ana", email: "ana@example.com", vacanteId: "analista" };
    try {
      // Act
      const first = registrarCandidato(database, input);
      const second = registrarCandidato(database, { ...input, email: " ANA@example.com ", vacanteId: "desarrollador" });
      const records = database.select().from(schema.candidatos).all();
      // Assert
      expect(first.success).toBe(true);
      expect(second.success).toBe(false);
      expect(records).toHaveLength(1);
      expect(records[0].vacanteId).toBe("analista");
    } finally {
      sqlite.close();
    }
  });

  it("rechaza una vacante cerrada y no inserta datos", () => {
    // Arrange
    const { sqlite, database } = prepare();
    try {
      // Act
      const result = registrarCandidato(database, { nombre: "Ana", email: "ana@example.com", vacanteId: "cerrada" });
      // Assert
      expect(result.success).toBe(false);
      if (!result.success) expect(result.error).toContain("cerrada");
      expect(database.select().from(schema.candidatos).all()).toHaveLength(0);
    } finally {
      sqlite.close();
    }
  });

  it("comprueba el estado actualizado de la vacante al confirmar", () => {
    // Arrange
    const { sqlite, database } = prepare();
    const input = { nombre: "Ana", email: "ana@example.com", vacanteId: "analista" };
    try {
      database.update(schema.vacantes).set({ estado: "Cerrada" }).where(eq(schema.vacantes.id, "analista")).run();
      // Act
      const result = registrarCandidato(database, input);
      // Assert
      expect(result.success).toBe(false);
      if (!result.success) expect(result.error).toContain("cerrada");
      expect(database.select().from(schema.candidatos).all()).toHaveLength(0);
    } finally {
      sqlite.close();
    }
  });

  it("rechaza una vacante incompleta e informa todos los campos faltantes", () => {
    // Arrange
    const { sqlite, database } = prepare();
    try {
      database.update(schema.vacantes).set({ cargo: "", fechaApertura: "" }).where(eq(schema.vacantes.id, "analista")).run();
      // Act
      const result = registrarCandidato(database, { nombre: "Ana", email: "ana@example.com", vacanteId: "analista" });
      // Assert
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toContain("cargo");
        expect(result.error).toContain("fecha de apertura");
      }
      expect(database.select().from(schema.candidatos).all()).toHaveLength(0);
    } finally {
      sqlite.close();
    }
  });

  it("rechaza una vacante inexistente", () => {
    // Arrange
    const { sqlite, database } = prepare();
    try {
      // Act
      const result = registrarCandidato(database, { nombre: "Ana", email: "ana@example.com", vacanteId: "inexistente" });
      // Assert
      expect(result.success).toBe(false);
      if (!result.success) expect(result.error).toContain("no existe");
      expect(database.select().from(schema.candidatos).all()).toHaveLength(0);
    } finally {
      sqlite.close();
    }
  });

  it("rechaza una vacante que no está abierta", () => {
    // Arrange
    const { sqlite, database } = prepare();
    try {
      database.update(schema.vacantes).set({ estado: "Suspendida" }).where(eq(schema.vacantes.id, "analista")).run();
      // Act
      const result = registrarCandidato(database, { nombre: "Ana", email: "ana@example.com", vacanteId: "analista" });
      // Assert
      expect(result.success).toBe(false);
      expect(database.select().from(schema.candidatos).all()).toHaveLength(0);
    } finally {
      sqlite.close();
    }
  });
});
