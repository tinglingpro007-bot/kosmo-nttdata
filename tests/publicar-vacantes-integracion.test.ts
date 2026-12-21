import Database from "better-sqlite3";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { describe, expect, it } from "vitest";

import { syncSchema } from "@/db";
import { registrarCandidato } from "@/db/candidate-registration";
import * as schema from "@/db/schema";
import { actualizarRequisitos, crearVacante } from "@/db/vacancy-management";

const input = {
  cargo: "Analista de Sistemas",
  area: "Tecnología",
  requisitos: "Inglés intermedio",
  fechaApertura: "2025-03-01",
};

function prepare(withHistory = true) {
  const sqlite = new Database(":memory:");
  syncSchema(sqlite, withHistory ? schema : { vacantes: schema.vacantes });
  return { sqlite, database: drizzle(sqlite, { schema }) };
}

describe("gestión de vacantes con SQLite", () => {
  it("guarda los datos, el estado inicial y el historial, y admite una postulación", () => {
    // Arrange
    const { sqlite, database } = prepare();
    try {
      // Act
      const result = crearVacante(database, input);
      const vacancy = database.select().from(schema.vacantes).get();
      const history = database.select().from(schema.vacanteHistorial).all();
      const application = registrarCandidato(database, {
        nombre: "Ana", email: "ana@example.com", vacanteId: vacancy!.id,
      });

      // Assert
      expect(result.success).toBe(true);
      expect(vacancy).toMatchObject({ ...input, estado: "Abierta" });
      expect(history).toHaveLength(1);
      expect(history[0]).toMatchObject({ vacanteId: vacancy!.id, accion: "CREACION" });
      expect(application.success).toBe(true);
      expect(database.select().from(schema.candidatos).get()?.vacanteId).toBe(vacancy!.id);
    } finally {
      sqlite.close();
    }
  });

  it("rechaza campos obligatorios incompletos sin escribir", () => {
    // Arrange
    const { sqlite, database } = prepare();
    try {
      // Act
      const result = crearVacante(database, { ...input, area: " ", fechaApertura: "" });

      // Assert
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.errores?.area).toBe("El campo área solicitante es obligatorio");
        expect(result.errores?.fechaApertura).toBe("El campo fecha de apertura es obligatorio");
      }
      expect(database.select().from(schema.vacantes).all()).toHaveLength(0);
      expect(database.select().from(schema.vacanteHistorial).all()).toHaveLength(0);
    } finally {
      sqlite.close();
    }
  });

  it("advierte sobre duplicados abiertos y solo crea otro tras la confirmación", () => {
    // Arrange
    const { sqlite, database } = prepare();
    try {
      crearVacante(database, input);
      // Act
      const warning = crearVacante(database, { ...input, cargo: " analista de sistemas ", area: "TECNOLOGÍA" });
      const countBeforeConfirmation = database.select().from(schema.vacantes).all().length;
      const confirmed = crearVacante(database, input, true);

      // Assert
      expect(warning.success).toBe(false);
      if (!warning.success) expect(warning.requiereConfirmacion).toBe(true);
      expect(countBeforeConfirmation).toBe(1);
      expect(confirmed.success).toBe(true);
      expect(database.select().from(schema.vacantes).all()).toHaveLength(2);
      expect(database.select().from(schema.vacanteHistorial).all()).toHaveLength(2);
    } finally {
      sqlite.close();
    }
  });

  it("permite registrar el mismo cargo y área si la vacante anterior está cerrada", () => {
    // Arrange
    const { sqlite, database } = prepare();
    try {
      crearVacante(database, input);
      const previous = database.select().from(schema.vacantes).get()!;
      database.update(schema.vacantes).set({ estado: "Cerrada" }).where(eq(schema.vacantes.id, previous.id)).run();
      // Act
      const result = crearVacante(database, input);
      // Assert
      expect(result.success).toBe(true);
      expect(database.select().from(schema.vacantes).all()).toHaveLength(2);
    } finally {
      sqlite.close();
    }
  });

  it("actualiza una vacante abierta y registra el responsable y los cambios", () => {
    // Arrange
    const { sqlite, database } = prepare();
    try {
      crearVacante(database, input);
      const vacancy = database.select().from(schema.vacantes).get()!;
      // Act
      const result = actualizarRequisitos(database, {
        vacanteId: vacancy.id, requisitos: "Inglés avanzado", responsable: "Lucía Pérez",
      });
      const updated = database.select().from(schema.vacantes).get();
      const history = database.select().from(schema.vacanteHistorial).all();

      // Assert
      expect(result.success).toBe(true);
      expect(updated?.requisitos).toBe("Inglés avanzado");
      expect(history).toHaveLength(2);
      const change = history.find((entry) => entry.accion === "ACTUALIZACION_REQUISITOS");
      expect(change).toMatchObject({ responsable: "Lucía Pérez" });
      expect(change?.fecha).toBeInstanceOf(Date);
      expect(change?.detalle).toContain("Inglés intermedio");
      expect(change?.detalle).toContain("Inglés avanzado");
    } finally {
      sqlite.close();
    }
  });

  it("rechaza la actualización si la vacante fue cerrada antes de guardar", () => {
    // Arrange
    const { sqlite, database } = prepare();
    try {
      crearVacante(database, input);
      const vacancy = database.select().from(schema.vacantes).get()!;
      database.update(schema.vacantes).set({ estado: "Cerrada" }).where(eq(schema.vacantes.id, vacancy.id)).run();
      // Act
      const result = actualizarRequisitos(database, {
        vacanteId: vacancy.id, requisitos: "Nuevos", responsable: "Lucía Pérez",
      });

      // Assert
      expect(result.success).toBe(false);
      if (!result.success) expect(result.error).toBe("No se puede modificar una vacante cerrada");
      expect(database.select().from(schema.vacantes).get()?.requisitos).toBe(input.requisitos);
      expect(database.select().from(schema.vacanteHistorial).all()).toHaveLength(1);
    } finally {
      sqlite.close();
    }
  });

  it("revierte la creación si no puede guardar el historial", () => {
    // Arrange
    const { sqlite, database } = prepare(false);
    try {
      // Act & Assert
      expect(() => crearVacante(database, input)).toThrow();
      expect(database.select().from(schema.vacantes).all()).toHaveLength(0);
    } finally {
      sqlite.close();
    }
  });

  it("revierte la actualización si no puede guardar el historial", () => {
    // Arrange
    const { sqlite, database } = prepare(false);
    try {
      database.insert(schema.vacantes).values({ id: "v1", ...input }).run();
      // Act & Assert
      expect(() => actualizarRequisitos(database, {
        vacanteId: "v1", requisitos: "Nuevos", responsable: "Lucía Pérez",
      })).toThrow();
      expect(database.select().from(schema.vacantes).get()?.requisitos).toBe(input.requisitos);
    } finally {
      sqlite.close();
    }
  });

  it("rechaza cambios incompletos o vacantes inexistentes", () => {
    // Arrange
    const { sqlite, database } = prepare();
    try {
      // Act
      const invalid = actualizarRequisitos(database, { vacanteId: "v1", requisitos: " ", responsable: "" });
      const missing = actualizarRequisitos(database, { vacanteId: "v1", requisitos: "Experiencia", responsable: "Lucía" });
      // Assert
      expect(invalid.success).toBe(false);
      if (!invalid.success) {
        expect(invalid.errores?.requisitos).toBe("El campo requisitos es obligatorio");
        expect(invalid.errores?.responsable).toBe("El campo responsable es obligatorio");
      }
      expect(missing.success).toBe(false);
      if (!missing.success) expect(missing.error).toBe("La vacante no existe.");
      expect(database.select().from(schema.vacanteHistorial).all()).toHaveLength(0);
    } finally {
      sqlite.close();
    }
  });
});
