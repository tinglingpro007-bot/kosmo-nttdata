"use client";

import { useState, useTransition } from "react";
import { Briefcase } from "lucide-react";

import { Alert } from "@/components/ui/alert";
import { BadgeStatus } from "@/components/ui/badge-status";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardBody,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Modal } from "@/components/ui/modal";
import { Steps } from "@/components/ui/steps";
import { Textarea } from "@/components/ui/textarea";
import { Toast, ToastContainer } from "@/components/ui/toast";
import { validarVacante, type VacanteInput } from "@/domain/vacantes";

import { crearVacanteAction } from "../actions";
import type { CrearVacanteResultado } from "../types";

const PASOS = [
  { id: 1, title: "Datos básicos", description: "Cargo, área y fecha" },
  { id: 2, title: "Requisitos", description: "Perfil y condiciones" },
  { id: 3, title: "Confirmación", description: "Revisar y guardar" },
];

const FORM_INICIAL: VacanteInput = {
  cargo: "",
  area: "",
  requisitos: "",
  fechaApertura: "",
};

export function VacanteForm() {
  const [paso, setPaso] = useState(1);
  const [form, setForm] = useState<VacanteInput>(FORM_INICIAL);
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [duplicado, setDuplicado] = useState(false);
  const [isPending, startTransition] = useTransition();

  const actualizar = (campo: keyof VacanteInput, valor: string) => {
    setForm((prev): VacanteInput => ({ ...prev, [campo]: valor }));
    setErrores((prev) => {
      const next = { ...prev };
      delete next[campo];
      return next;
    });
  };

  const siguiente = () => {
    const resultado = validarVacante(form);
    setErrores(resultado.errores);

    if (paso === 1) {
      if (resultado.errores.cargo || resultado.errores.area || resultado.errores.fechaApertura) {
        return;
      }
    }
    if (paso === 2 && resultado.errores.requisitos) {
      return;
    }

    setPaso((p) => p + 1);
  };

  const guardar = (force: boolean) => {
    setError(null);
    startTransition(async () => {
      const resultado: CrearVacanteResultado = await crearVacanteAction(form, force);
      if (resultado.success) {
        setMensaje(resultado.mensaje);
        setForm(FORM_INICIAL);
        setErrores({});
        setPaso(1);
        setDuplicado(false);
      } else if (resultado.requiereConfirmacion) {
        setDuplicado(true);
      } else {
        setErrores(resultado.errores ?? {});
        setError(resultado.error ?? "Revisa los datos de la vacante antes de guardar.");
        setDuplicado(false);
        if (resultado.errores?.cargo || resultado.errores?.area || resultado.errores?.fechaApertura) {
          setPaso(1);
        } else if (resultado.errores?.requisitos) {
          setPaso(2);
        }
      }
    });
  };

  return (
    <Card>
      <CardHeader>
        <div className="d-flex align-items-center gap-2">
          <Briefcase size={18} className="text-primary" />
          <CardTitle>Nueva vacante</CardTitle>
        </div>
        <CardDescription>
          Registra una vacante con sus requisitos y fecha de apertura.
        </CardDescription>
      </CardHeader>
      <CardBody>
        <Steps steps={PASOS} currentStep={paso} className="mb-4 px-0" />

        {error && <Alert variant="danger">{error}</Alert>}

        {paso === 1 && (
          <div className="d-flex flex-column gap-3">
            <div>
              <Label htmlFor="cargo">Cargo</Label>
              <Input
                id="cargo"
                value={form.cargo}
                isInvalid={Boolean(errores.cargo)}
                onChange={(e) => actualizar("cargo", e.target.value)}
                placeholder="Ej. Analista de Sistemas"
              />
              {errores.cargo && <div className="text-danger small mt-1">{errores.cargo}</div>}
            </div>
            <div>
              <Label htmlFor="area">Área solicitante</Label>
              <Input
                id="area"
                value={form.area}
                isInvalid={Boolean(errores.area)}
                onChange={(e) => actualizar("area", e.target.value)}
                placeholder="Ej. Tecnología"
              />
              {errores.area && <div className="text-danger small mt-1">{errores.area}</div>}
            </div>
            <div>
              <Label htmlFor="fechaApertura">Fecha de apertura</Label>
              <Input
                id="fechaApertura"
                type="date"
                value={form.fechaApertura}
                isInvalid={Boolean(errores.fechaApertura)}
                onChange={(e) => actualizar("fechaApertura", e.target.value)}
              />
              {errores.fechaApertura && (
                <div className="text-danger small mt-1">{errores.fechaApertura}</div>
              )}
            </div>
          </div>
        )}

        {paso === 2 && (
          <div>
            <Label htmlFor="requisitos">Requisitos</Label>
            <Textarea
              id="requisitos"
              rows={4}
              value={form.requisitos}
              isInvalid={Boolean(errores.requisitos)}
              onChange={(e) => actualizar("requisitos", e.target.value)}
              placeholder="Ej. Inglés intermedio, 3 años de experiencia"
            />
            {errores.requisitos && (
              <div className="text-danger small mt-1">{errores.requisitos}</div>
            )}
          </div>
        )}

        {paso === 3 && (
          <div className="d-flex flex-column gap-3">
            <Alert variant="info" title="Revisa los datos antes de guardar">
              Verifica cargo, área, requisitos y fecha de apertura.
            </Alert>
            <div className="border rounded p-3 d-flex flex-column gap-2">
              <ResumenItem label="Cargo" valor={form.cargo} />
              <ResumenItem label="Área solicitante" valor={form.area} />
              <ResumenItem label="Requisitos" valor={form.requisitos} />
              <ResumenItem label="Fecha de apertura" valor={form.fechaApertura} />
              <div className="d-flex justify-content-between align-items-center gap-3">
                <span className="text-secondary small">Estado inicial</span>
                <BadgeStatus status="active" label="Abierta" />
              </div>
            </div>
          </div>
        )}

        <div className="d-flex justify-content-between mt-4">
          <Button
            variant="outline"
            onClick={() => setPaso((p) => Math.max(1, p - 1))}
            disabled={paso === 1 || isPending}
          >
            Atrás
          </Button>
          {paso < 3 ? (
            <Button onClick={siguiente} disabled={isPending}>
              Siguiente
            </Button>
          ) : (
            <Button onClick={() => guardar(false)} disabled={isPending}>
              {isPending ? "Guardando..." : "Guardar"}
            </Button>
          )}
        </div>
      </CardBody>

      <Modal
        isOpen={duplicado}
        onClose={() => setDuplicado(false)}
        title="Posible vacante duplicada"
      >
        <p className="text-muted mb-0">
          Ya existe una vacante abierta con el mismo cargo y área. ¿Desea continuar?
        </p>
        <div className="d-flex justify-content-end gap-2 mt-4">
          <Button variant="outline" onClick={() => setDuplicado(false)}>
            Cancelar
          </Button>
          <Button onClick={() => guardar(true)} disabled={isPending}>
            Sí, continuar
          </Button>
        </div>
      </Modal>

      {mensaje && (
        <ToastContainer position="bottom-end">
          <Toast title={mensaje} variant="success" onClose={() => setMensaje(null)} />
        </ToastContainer>
      )}
    </Card>
  );
}

function ResumenItem({ label, valor }: { label: string; valor: string }) {
  return (
    <div className="d-flex justify-content-between gap-3">
      <span className="text-secondary small">{label}</span>
      <span className="text-dark fw-medium text-end">{valor || "—"}</span>
    </div>
  );
}
