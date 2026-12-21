"use client";

import React, { useState } from "react";
import type { VacanteConCandidatos, CandidatoConDetalle } from "../types";
import { ETAPAS_SELECCION } from "../logic";
import { Card, BadgeStatus, Alert } from "@/components/ui";

interface CandidatoViewProps {
  vacantes: VacanteConCandidatos[];
}

export function CandidatoView({ vacantes }: CandidatoViewProps) {
  const [emailQuery, setEmailQuery] = useState<string>("");
  const [candidatoBuscado, setCandidatoBuscado] = useState<CandidatoConDetalle | null>(null);
  const [vacanteAsociada, setVacanteAsociada] = useState<VacanteConCandidatos | null>(null);
  const [searched, setSearched] = useState<boolean>(false);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!emailQuery.trim()) return;

    let foundCandidato: CandidatoConDetalle | null = null;
    let foundVacante: VacanteConCandidatos | null = null;

    for (const v of vacantes) {
      const match = v.candidatos.find(
        (c) => c.email.trim().toLowerCase() === emailQuery.trim().toLowerCase()
      );
      if (match) {
        foundCandidato = match;
        foundVacante = v;
        break;
      }
    }

    setCandidatoBuscado(foundCandidato);
    setVacanteAsociada(foundVacante);
    setSearched(true);
  }

  return (
    <div className="row justify-content-center">
      <div className="col-12 col-lg-8">
        <Card title="Portal de Consulta de Postulación (Candidato)" className="shadow-sm border-0 mb-4">
          <p className="text-muted small mb-3">
            Ingrese su correo electrónico registrado para consultar el estado actual de su postulación, las etapas superadas y el avance del proceso de selección.
          </p>

          <form onSubmit={handleSearch} className="row g-3">
            <div className="col-12 col-md-9">
              <input
                type="email"
                className="form-control"
                placeholder="ejemplo@correo.com"
                value={emailQuery}
                onChange={(e) => setEmailQuery(e.target.value)}
                required
              />
            </div>
            <div className="col-12 col-md-3">
              <button type="submit" className="btn btn-primary w-100">
                Consultar Estado
              </button>
            </div>
          </form>
        </Card>

        {searched && !candidatoBuscado && (
          <Alert variant="warning">
            No se encontró ninguna postulación activa asociada al correo electrónico <strong>{emailQuery}</strong>. Verifique que sea el correo con el que se postuló.
          </Alert>
        )}

        {candidatoBuscado && vacanteAsociada && (
          <div className="d-flex flex-column gap-4">
            <Card title={`Estado de su Postulación: ${candidatoBuscado.nombre}`} className="shadow-sm border-0">
              <div className="row g-3 mb-4">
                <div className="col-md-6">
                  <span className="text-muted small d-block">Cargo Postulado</span>
                  <span className="fw-semibold text-primary">{vacanteAsociada.cargo}</span>
                </div>
                <div className="col-md-6">
                  <span className="text-muted small d-block">Área Solicitante</span>
                  <span className="fw-semibold">{vacanteAsociada.area}</span>
                </div>
                <div className="col-md-6">
                  <span className="text-muted small d-block">Estado Actual</span>
                  <BadgeStatus
                    status={
                      candidatoBuscado.estado === "Rechazado"
                        ? "danger"
                        : candidatoBuscado.estado === "Contratado"
                        ? "success"
                        : "primary"
                    }
                    label={candidatoBuscado.estado}
                  />
                </div>
                <div className="col-md-6">
                  <span className="text-muted small d-block">Estado de la Vacante</span>
                  <span className="badge bg-secondary">{vacanteAsociada.estado}</span>
                </div>
              </div>

              <div className="bg-light p-3 rounded border mb-3">
                <label className="form-label fw-semibold small text-muted mb-3 d-block">Progreso de Etapas del Proceso</label>
                <div className="d-flex flex-wrap gap-2 align-items-center justify-content-between">
                  {ETAPAS_SELECCION.map((etapa, idx) => {
                    const currentIdx = ETAPAS_SELECCION.indexOf(candidatoBuscado.estado as (typeof ETAPAS_SELECCION)[number]);
                    const isReached = candidatoBuscado.estado === "Rechazado" ? false : currentIdx >= idx;
                    const isCurrent = candidatoBuscado.estado === etapa;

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
                          <div className="small text-uppercase" style={{ fontSize: "0.7rem" }}>Etapa {idx + 1}</div>
                          {etapa}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {candidatoBuscado.estado === "Rechazado" && (
                <Alert variant="danger">
                  Su proceso para esta vacante ha finalizado con estado Rechazado. Agradecemos su interés en NTTDATA.
                </Alert>
              )}

              {candidatoBuscado.estado === "Contratado" && (
                <Alert variant="success">
                  ¡Felicitaciones! Ha superado todas las etapas y su proceso de contratación ha sido concluido con éxito.
                </Alert>
              )}

              {candidatoBuscado.estado !== "Rechazado" && candidatoBuscado.estado !== "Contratado" && (
                <Alert variant="info">
                  Su proceso se encuentra activo. El área de reclutamiento le notificará sobre los siguientes pasos.
                </Alert>
              )}
            </Card>

            <Card title="Historial del Proceso" className="shadow-sm border-0">
              {!candidatoBuscado.historial || candidatoBuscado.historial.length === 0 ? (
                <div className="text-muted small py-2">Sin movimientos registrados en el historial todavía.</div>
              ) : (
                <div className="timeline ps-2">
                  {candidatoBuscado.historial.map((h, i) => (
                    <div key={h.id || i} className="mb-3 border-start border-primary ps-3 pb-2">
                      <div className="d-flex justify-content-between align-items-center">
                        <span className="fw-bold text-primary small">
                          {h.etapaAnterior} → {h.etapaNueva}
                        </span>
                        <span className="text-muted small">{new Date(h.fecha).toLocaleString()}</span>
                      </div>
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
