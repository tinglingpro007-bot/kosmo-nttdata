"use client";

import React, { useState } from "react";
import type { VacanteConCandidatos } from "../types";
import { ETAPAS_SELECCION } from "../logic";
import { avanzarEtapaCandidatoAction, rechazarCandidatoAction } from "../actions";
import { Card, BadgeStatus, Alert } from "@/components/ui";
import type { CandidatoHistorial } from "@/db/schema";

interface ReclutadorViewProps {
  vacantes: VacanteConCandidatos[];
  historialGeneral: CandidatoHistorial[];
}

export function ReclutadorView({ vacantes, historialGeneral: _historialGeneral }: ReclutadorViewProps) {
  const [selectedVacanteId, setSelectedVacanteId] = useState<string>(vacantes[0]?.id || "");
  const [selectedCandidatoId, setSelectedCandidatoId] = useState<string>("");
  const [responsable, setResponsable] = useState<string>("Lic. Reclutamiento RRHH");
  const [detalle, setDetalle] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "danger"; message: string } | null>(null);

  const activeVacante = vacantes.find((v) => v.id === selectedVacanteId) || vacantes[0];
  const candidatoSeleccionado = activeVacante?.candidatos.find((c) => c.id === selectedCandidatoId) || activeVacante?.candidatos[0];

  async function handleAvanzar(e: React.FormEvent) {
    e.preventDefault();
    if (!candidatoSeleccionado) return;

    setLoading(true);
    setFeedback(null);

    const formData = new FormData();
    formData.append("candidatoId", candidatoSeleccionado.id);
    formData.append("responsable", responsable);
    formData.append("detalle", detalle);

    const res = await avanzarEtapaCandidatoAction(formData);
    setLoading(false);

    if (res.success) {
      setFeedback({ type: "success", message: res.message || "Avance registrado con éxito." });
      setDetalle("");
    } else {
      setFeedback({ type: "danger", message: res.error || "Error al avanzar candidato." });
    }
  }

  async function handleRechazar() {
    if (!candidatoSeleccionado) return;
    if (!confirm(`¿Está seguro de rechazar a ${candidatoSeleccionado.nombre} en este proceso?`)) return;

    setLoading(true);
    setFeedback(null);

    const formData = new FormData();
    formData.append("candidatoId", candidatoSeleccionado.id);
    formData.append("responsable", responsable);
    formData.append("detalle", detalle || "Rechazado por el reclutador.");

    const res = await rechazarCandidatoAction(formData);
    setLoading(false);

    if (res.success) {
      setFeedback({ type: "success", message: res.message || "Candidato rechazado correctamente." });
      setDetalle("");
    } else {
      setFeedback({ type: "danger", message: res.error || "Error al rechazar candidato." });
    }
  }

  const candidatosList = activeVacante?.candidatos || [];

  return (
    <div className="row g-4">
      {feedback && (
        <div className="col-12">
          <Alert variant={feedback.type === "success" ? "success" : "danger"} onClose={() => setFeedback(null)}>
            {feedback.message}
          </Alert>
        </div>
      )}

      {/* Selector de Vacante y Lista de Candidatos */}
      <div className="col-12 col-lg-4">
        <Card title="Selección de Vacante y Candidato" className="h-100 shadow-sm border-0">
          <div className="mb-3">
            <label className="form-label fw-semibold small text-muted">Vacante Activa</label>
            <select
              className="form-select"
              value={selectedVacanteId}
              onChange={(e) => {
                setSelectedVacanteId(e.target.value);
                setSelectedCandidatoId("");
              }}
            >
              {vacantes.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.cargo} ({v.area}) - {v.estado}
                </option>
              ))}
            </select>
          </div>

          <div className="mb-3">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <label className="form-label fw-semibold small text-muted mb-0">Candidatos Postulados</label>
              <span className="badge bg-secondary">{candidatosList.length}</span>
            </div>

            {candidatosList.length === 0 ? (
              <div className="text-center py-4 text-muted small border rounded bg-light">
                No hay candidatos en esta vacante.
              </div>
            ) : (
              <div className="list-group list-group-flush border rounded overflow-auto" style={{ maxHeight: "360px" }}>
                {candidatosList.map((c) => {
                  const isSelected = (candidatoSeleccionado?.id === c.id);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      className={`list-group-item list-group-item-action p-3 text-start ${isSelected ? "active bg-primary text-white" : ""}`}
                      onClick={() => setSelectedCandidatoId(c.id)}
                    >
                      <div className="d-flex w-100 justify-content-between align-items-center">
                        <h6 className="mb-1 fw-bold">{c.nombre}</h6>
                        <BadgeStatus status={c.estado === "Rechazado" ? "danger" : c.estado === "Contratado" ? "success" : "warning"} label={c.estado} />
                      </div>
                      <p className={`mb-1 small ${isSelected ? "text-white-50" : "text-muted"}`}>{c.email}</p>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Detalle y Workflow de Etapas del Candidato Seleccionado */}
      <div className="col-12 col-lg-8">
        {!candidatoSeleccionado ? (
          <Card title="Gestión de Etapas" className="h-100 shadow-sm border-0">
            <div className="text-center py-5 text-muted">
              Seleccione una vacante y un candidato para gestionar su avance por etapas.
            </div>
          </Card>
        ) : (
          <div className="d-flex flex-column gap-4">
            <Card title={`Evaluación de Candidato: ${candidatoSeleccionado.nombre}`} className="shadow-sm border-0">
              <div className="row g-3 mb-4">
                <div className="col-md-6">
                  <span className="text-muted small d-block">Correo Electrónico</span>
                  <span className="fw-semibold">{candidatoSeleccionado.email}</span>
                </div>
                <div className="col-md-6">
                  <span className="text-muted small d-block">Estado Actual en Proceso</span>
                  <BadgeStatus
                    status={
                      candidatoSeleccionado.estado === "Rechazado"
                        ? "danger"
                        : candidatoSeleccionado.estado === "Contratado"
                        ? "success"
                        : "primary"
                    }
                    label={candidatoSeleccionado.estado}
                  />
                </div>
              </div>

              {/* Steps indicador de progreso secuencial */}
              <div className="mb-4 bg-light p-3 rounded border">
                <label className="form-label fw-semibold small text-muted mb-3 d-block">Progreso Secuencial de Etapas</label>
                <div className="d-flex flex-wrap gap-2 align-items-center justify-content-between">
                  {ETAPAS_SELECCION.map((etapa, idx) => {
                    const currentIdx = ETAPAS_SELECCION.indexOf(candidatoSeleccionado.estado as (typeof ETAPAS_SELECCION)[number]);
                    const isReached = candidatoSeleccionado.estado === "Rechazado" ? false : currentIdx >= idx;
                    const isCurrent = candidatoSeleccionado.estado === etapa;

                    return (
                      <div key={etapa} className="text-center flex-grow-1 px-1">
                        <div
                          className={`p-2 rounded small fw-bold ${
                            isCurrent
                              ? "bg-primary text-white shadow-sm"
                              : isReached
                              ? "bg-success text-white"
                              : "bg-white text-muted border"
                          }`}
                        >
                          <div className="small text-uppercase" style={{ fontSize: "0.7rem" }}>Paso {idx + 1}</div>
                          {etapa}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Formulario de avance o rechazo */}
              {activeVacante.estado !== "Abierta" ? (
                <Alert variant="warning">
                  No se pueden realizar cambios en vacantes cerradas. (Vacante en estado: {activeVacante.estado})
                </Alert>
              ) : candidatoSeleccionado.estado === "Rechazado" ? (
                <Alert variant="danger">Este candidato ha sido rechazado y no puede continuar en el proceso.</Alert>
              ) : candidatoSeleccionado.estado === "Contratado" ? (
                <Alert variant="success">Este candidato ha completado exitosamente todas las etapas y ha sido contratado.</Alert>
              ) : (
                <form onSubmit={handleAvanzar} className="border-top pt-3">
                  <div className="row g-3 mb-3">
                    <div className="col-md-6">
                      <label className="form-label small fw-semibold">Responsable de la Decisión (Reclutador)</label>
                      <input
                        type="text"
                        className="form-control"
                        value={responsable}
                        onChange={(e) => setResponsable(e.target.value)}
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label small fw-semibold">Siguiente Etapa Destino</label>
                      <input
                        type="text"
                        className="form-control bg-light"
                        value={ETAPAS_SELECCION[ETAPAS_SELECCION.indexOf(candidatoSeleccionado.estado as (typeof ETAPAS_SELECCION)[number]) + 1] || "Completado"}
                        readOnly
                      />
                    </div>
                    <div className="col-12">
                      <label className="form-label small fw-semibold">Comentarios / Observaciones de la Etapa</label>
                      <textarea
                        className="form-control"
                        rows={2}
                        value={detalle}
                        onChange={(e) => setDetalle(e.target.value)}
                        placeholder="Ej. Entrevista técnica superada con excelente puntuación en arquitectura backend."
                      />
                    </div>
                  </div>

                  <div className="d-flex gap-2 justify-content-end">
                    <button
                      type="button"
                      className="btn btn-outline-danger btn-sm"
                      onClick={handleRechazar}
                      disabled={loading}
                    >
                      Marcar como Rechazado
                    </button>
                    <button type="submit" className="btn btn-primary btn-sm" disabled={loading}>
                      {loading ? "Procesando..." : "Superó Etapa / Avanzar Siguiente"}
                    </button>
                  </div>
                </form>
              )}
            </Card>

            {/* Timeline de auditoría */}
            <Card title="Historial y Trazabilidad del Candidato" className="shadow-sm border-0">
              {!candidatoSeleccionado.historial || candidatoSeleccionado.historial.length === 0 ? (
                <div className="text-muted small py-3 text-center">
                  No hay registros históricos previos para este candidato. Se registrará automáticamente cada avance con fecha y responsable.
                </div>
              ) : (
                <div className="timeline ps-2">
                  {candidatoSeleccionado.historial.map((h, i) => (
                    <div key={h.id || i} className="mb-3 border-start border-primary ps-3 pb-2">
                      <div className="d-flex justify-content-between align-items-center">
                        <span className="fw-bold text-primary small">
                          {h.etapaAnterior} → {h.etapaNueva}
                        </span>
                        <span className="text-muted small">{new Date(h.fecha).toLocaleString()}</span>
                      </div>
                      <div className="small text-secondary fw-semibold mt-1">Responsable: {h.responsable}</div>
                      {h.detalle && <div className="small text-muted mt-1">{h.detalle}</div>}
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
