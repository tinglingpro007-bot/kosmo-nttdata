"use client";

import { useState, useTransition } from "react";
import { UserPlus } from "lucide-react";

import { Alert } from "@/components/ui/alert";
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
import { Select } from "@/components/ui/select";
import { Toast, ToastContainer } from "@/components/ui/toast";
import { validarCandidato } from "@/domain/candidatos";
import { soloVacantesAbiertas } from "@/domain/vacantes";

import { registrarCandidatoAction } from "../actions";
import type { VacanteView } from "../types";

interface CandidateFormProps {
  vacantes: VacanteView[];
}

const FORM_INICIAL = {
  nombre: "",
  email: "",
  telefono: "",
  vacanteId: "",
};

export function CandidateForm({ vacantes }: CandidateFormProps) {
  const abiertas = soloVacantesAbiertas(vacantes);

  const [form, setForm] = useState(FORM_INICIAL);
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const actualizar = (
    campo: "nombre" | "email" | "telefono" | "vacanteId",
    valor: string,
  ) => {
    setForm((prev): typeof FORM_INICIAL => ({ ...prev, [campo]: valor }));
    setErrores((prev) => {
      const next = { ...prev };
      delete next[campo];
      return next;
    });
  };

  const guardar = () => {
    const validacion = validarCandidato({
      nombre: form.nombre,
      email: form.email,
      telefono: form.telefono,
      vacanteId: form.vacanteId,
    });
    if (!validacion.ok) {
      setErrores(validacion.errores);
      return;
    }

    setErrores({});
    setError(null);
    startTransition(async () => {
      const resultado = await registrarCandidatoAction({
        nombre: form.nombre,
        email: form.email,
        telefono: form.telefono,
        vacanteId: form.vacanteId,
      });
      if (resultado.success) {
        setMensaje(resultado.mensaje);
        setForm(FORM_INICIAL);
      } else {
        setErrores(resultado.errores ?? {});
        setError(resultado.error ?? "No se pudo registrar el candidato.");
      }
    });
  };

  return (
    <Card className="h-100">
      <CardHeader>
        <div className="d-flex align-items-center gap-2">
          <UserPlus size={18} className="text-primary" />
          <CardTitle>Registrar candidato</CardTitle>
        </div>
        <CardDescription>Vincula un candidato a una vacante abierta.</CardDescription>
      </CardHeader>
      <CardBody className="d-flex flex-column gap-3">
        {abiertas.length === 0 ? (
          <Alert variant="warning">
            No hay vacantes abiertas para registrar candidatos.
          </Alert>
        ) : (
          <div className="row g-3">
            <div className="col-12">
              <Label htmlFor="vacanteId">Vacante</Label>
              <Select
                id="vacanteId"
                value={form.vacanteId}
                isInvalid={Boolean(errores.vacanteId)}
                onChange={(e) => actualizar("vacanteId", e.target.value)}
              >
                <option value="">Selecciona una vacante abierta</option>
                {abiertas.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.cargo} — {v.area}
                  </option>
                ))}
              </Select>
              {errores.vacanteId && (
                <div className="text-danger small mt-1">{errores.vacanteId}</div>
              )}
            </div>
            <div className="col-12 col-md-6">
              <Label htmlFor="nombre">Nombre completo</Label>
              <Input
                id="nombre"
                value={form.nombre}
                isInvalid={Boolean(errores.nombre)}
                onChange={(e) => actualizar("nombre", e.target.value)}
                placeholder="Ej. María López"
              />
              {errores.nombre && (
                <div className="text-danger small mt-1">{errores.nombre}</div>
              )}
            </div>
            <div className="col-12 col-md-6">
              <Label htmlFor="email">Correo electrónico</Label>
              <Input
                id="email"
                type="email"
                value={form.email}
                isInvalid={Boolean(errores.email)}
                onChange={(e) => actualizar("email", e.target.value)}
                placeholder="Ej. maria@correo.com"
              />
              {errores.email && (
                <div className="text-danger small mt-1">{errores.email}</div>
              )}
            </div>
            <div className="col-12 col-md-6">
              <Label htmlFor="telefono">Teléfono (opcional)</Label>
              <Input
                id="telefono"
                value={form.telefono}
                onChange={(e) => actualizar("telefono", e.target.value)}
                placeholder="Ej. +51 999 999 999"
              />
            </div>
            {error && <div className="col-12"><Alert variant="danger">{error}</Alert></div>}
            <div className="col-12">
              <Button onClick={guardar} disabled={isPending} className="w-100">
                {isPending ? "Guardando..." : "Guardar candidato"}
              </Button>
            </div>
          </div>
        )}
      </CardBody>

      {mensaje && (
        <ToastContainer position="bottom-end">
          <Toast title={mensaje} variant="success" onClose={() => setMensaje(null)} />
        </ToastContainer>
      )}
    </Card>
  );
}
