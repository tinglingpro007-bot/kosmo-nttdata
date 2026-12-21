// Database schema definitions using Drizzle ORM (SQLite)

import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const vacantes = sqliteTable("vacantes", {
  id: text("id").primaryKey(),
  cargo: text("cargo").notNull(),
  area: text("area").notNull(),
  requisitos: text("requisitos").notNull(),
  fechaApertura: text("fecha_apertura").notNull(),
  estado: text("estado").notNull().default("Abierta"),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const vacanteHistorial = sqliteTable("vacante_historial", {
  id: text("id").primaryKey(),
  vacanteId: text("vacante_id")
    .notNull()
    .references(() => vacantes.id),
  accion: text("accion").notNull(),
  fecha: integer("fecha", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
  responsable: text("responsable").notNull(),
  detalle: text("detalle"),
});

// Cada fila representa una postulación en el proceso compartido actual.
export const candidatos = sqliteTable("candidatos", {
  id: text("id").primaryKey(),
  nombre: text("nombre").notNull(),
  email: text("email").notNull(),
  telefono: text("telefono"),
  vacanteId: text("vacante_id")
    .notNull()
    .references(() => vacantes.id),
  estado: text("estado").notNull().default("Postulado"),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const candidatoHistorial = sqliteTable("candidato_historial", {
  id: text("id").primaryKey(),
  candidatoId: text("candidato_id")
    .notNull()
    .references(() => candidatos.id),
  etapaAnterior: text("etapa_anterior").notNull(),
  etapaNueva: text("etapa_nueva").notNull(),
  resultado: text("resultado").notNull(),
  fecha: integer("fecha", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
  responsable: text("responsable").notNull(),
  detalle: text("detalle"),
});

export type Vacante = typeof vacantes.$inferSelect;
export type NewVacante = typeof vacantes.$inferInsert;
export type VacanteHistorial = typeof vacanteHistorial.$inferSelect;
export type NewVacanteHistorial = typeof vacanteHistorial.$inferInsert;
export type Candidato = typeof candidatos.$inferSelect;
export type NewCandidato = typeof candidatos.$inferInsert;
export type CandidatoHistorial = typeof candidatoHistorial.$inferSelect;
export type NewCandidatoHistorial = typeof candidatoHistorial.$inferInsert;
