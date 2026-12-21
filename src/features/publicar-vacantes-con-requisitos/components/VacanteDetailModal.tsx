"use client";

import { useEffect, useState, useTransition } from "react";
import { History, PencilLine } from "lucide-react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Modal } from "@/components/ui/modal";
import { Textarea } from "@/components/ui/textarea";
import { Timeline, TimelineItem } from "@/components/ui/timeline";
import { Toast, ToastContainer } from "@/components/ui/toast";

import { actualizarRequisitosAction } from "../actions";
import type { HistorialView, VacanteView } from "../types";
import { VacanteEstadoBadge } from "./VacanteEstadoBadge";

interface VacanteDetailModalProps {
  vacante: VacanteView | null;
  historial: HistorialView[];
  onClose: () => void;
}

export function VacanteDetailModal({
  vacante,
  historial,
  onClose,
}: VacanteDetailModalProps) {
  const [editando, setEditando] = useState(false);
  const [requisitos, setRequisitos] = useState("");
  const [responsable, setResponsable] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    setEditando(false);
    setError(null);
    setErrores({});
    setRequisitos(vacante?.requisitos ?? "");
    setResponsable("");
  }, [vacante?.id, vacante?.requisitos]);

  if (!vacante) return null;

  const historialVacante = historial.filter((h) => h.vacanteId === vacante.id);

  const iniciarEdicion = () => {
    if (vacante.estado !== "Abierta") {
      setError("No se puede modificar una vacante cerrada");
      setEditando(false);
      return;
    }
    setError(null);
    setRequisitos(vacante.requisitos);
    setEditando(true);
  };

  const guardarCambios = () => {
    startTransition(async () => {
      const resultado = await actualizarRequisitosAction({
        vacanteId: vacante.id,
        requisitos,
        responsable,
      });
      if (resultado.success) {
        setMensaje(resultado.mensaje);
        setEditando(false);
        setErrores({});
      } else {
        setErrores(resultado.errores ?? {});
        if (resultado.error) setError(resultado.error);
      }
    });
  };

  return (
    <>
      <Modal isOpen onClose={onClose} title="Detalle de vacante" size="lg">
        <div className="d-flex flex-column gap-3">
          <div className="d-flex align-items-center justify-content-between">
            <div>
              <h5 className="fw-bold text-dark mb-1">{vacante.cargo}</h5>
              <span className="text-secondary small">{vacante.area}</span>
            </div>
            <VacanteEstadoBadge estado={vacante.estado} />
          </div>

          <div className="row g-3">
            <Campo label="Cargo" valor={vacante.cargo} />
            <Campo label="Área solicitante" valor={vacante.area} />
            <Campo label="Fecha de apertura" valor={vacante.fechaApertura} />
            <Campo label="Estado" valor={vacante.estado} />
          </div>

          <div>
            <Label>Requisitos</Label>
            {editando ? (
              <div className="d-flex flex-column gap-2">
                <Textarea
                  rows={3}
                  value={requisitos}
                  isInvalid={Boolean(errores.requisitos)}
                  onChange={(e) => {
                    setRequisitos(e.target.value);
                    setErrores((prev) => {
                      const next = { ...prev };
                      delete next.requisitos;
                      return next;
                    });
                  }}
                />
                {errores.requisitos && (
                  <div className="text-danger small">{errores.requisitos}</div>
                )}
                <div>
                  <Label htmlFor="responsable">Responsable de la modificación</Label>
                  <Input
                    id="responsable"
                    value={responsable}
                    isInvalid={Boolean(errores.responsable)}
                    onChange={(e) => {
                      setResponsable(e.target.value);
                      setErrores((prev) => {
                        const next = { ...prev };
                        delete next.responsable;
                        return next;
                      });
                    }}
                    placeholder="Nombre del reclutador"
                  />
                  {errores.responsable && (
                    <div className="text-danger small">{errores.responsable}</div>
                  )}
                </div>
                <div className="d-flex gap-2">
                  <Button onClick={guardarCambios} disabled={isPending}>
                    {isPending ? "Guardando..." : "Guardar cambios"}
                  </Button>
                  <Button variant="outline" onClick={() => setEditando(false)}>
                    Cancelar
                  </Button>
                </div>
              </div>
            ) : (
              <p className="text-dark mb-0">{vacante.requisitos}</p>
            )}
          </div>

          {error && <Alert variant="danger">{error}</Alert>}

          <div>
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="fw-semibold text-dark d-inline-flex align-items-center gap-2">
                <History size={16} className="text-primary" /> Historial
              </span>
              {!editando && (
                <Button variant="outline" size="sm" onClick={iniciarEdicion}>
                  <PencilLine size={14} /> Editar requisitos
                </Button>
              )}
            </div>

            {historialVacante.length === 0 ? (
              <p className="text-muted small mb-0">Sin movimientos registrados.</p>
            ) : (
              <Timeline>
                {historialVacante.map((h) => (
                  <TimelineItem
                    key={h.id}
                    title={accionLabel(h.accion)}
                    timestamp={formatearFecha(h.fecha)}
                    description={h.detalle}
                    variant={h.accion === "CREACION" ? "primary" : "warning"}
                  >
                    <span className="text-secondary small">Responsable: {h.responsable}</span>
                  </TimelineItem>
                ))}
              </Timeline>
            )}
          </div>
        </div>
      </Modal>

      {mensaje && (
        <ToastContainer position="bottom-end">
          <Toast title={mensaje} variant="success" onClose={() => setMensaje(null)} />
        </ToastContainer>
      )}
    </>
  );
}

function Campo({ label, valor }: { label: string; valor: string }) {
  return (
    <div className="col-12 col-md-6">
      <div className="text-secondary small text-uppercase mb-1">{label}</div>
      <div className="text-dark fw-medium">{valor}</div>
    </div>
  );
}

function accionLabel(accion: string): string {
  if (accion === "CREACION") return "Creación de la vacante";
  if (accion === "ACTUALIZACION_REQUISITOS") return "Actualización de requisitos";
  return accion;
}

function formatearFecha(iso: string): string {
  return new Date(iso).toLocaleString("es-ES", {
    dateStyle: "short",
    timeStyle: "short",
  });
}
