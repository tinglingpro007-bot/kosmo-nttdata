"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Alert } from "@/components/ui/alert";
import { BadgeStatus } from "@/components/ui/badge-status";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Steps } from "@/components/ui/steps";
import { soloVacantesAbiertas } from "@/domain/vacantes";
import { validarCandidato } from "../logic";
import { registrarCandidatoAction } from "../actions";
import type { ApplicationView, VacancyView } from "../types";

const emptyForm = { nombre: "", email: "", telefono: "", vacanteId: "" };
const steps = [{ id: "candidate", title: "Candidato" }, { id: "vacancy", title: "Vacante" }, { id: "confirm", title: "Confirmar" }];

export function RegistrationForm({ vacantes, postulaciones }: { vacantes: VacancyView[]; postulaciones: ApplicationView[] }) {
  const [form, setForm] = useState(emptyForm);
  const [existingCandidateId, setExistingCandidateId] = useState("");
  const [step, setStep] = useState(1);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<{ kind: "success" | "danger"; message: string } | null>(null);
  const [pending, startTransition] = useTransition();
  const openVacancies = soloVacantesAbiertas(vacantes);
  const selectedVacancy = openVacancies.find((v) => v.id === form.vacanteId);

  function next() {
    setFeedback(null);
    if (step === 1) {
      const result = validarCandidato({ ...form, vacanteId: "seleccion-pendiente" });
      setErrors(result.errores);
      if (!result.ok) return;
    }
    if (step === 2 && !selectedVacancy) {
      setErrors({ vacanteId: "Debe seleccionar una vacante abierta" });
      return;
    }
    setErrors({});
    setStep((current) => Math.min(current + 1, 3));
  }

  function submit() {
    setFeedback(null);
    startTransition(async () => {
      const result = await registrarCandidatoAction(form);
      if (result.success) {
        setForm(emptyForm);
        setExistingCandidateId("");
        setStep(1);
        setErrors({});
        setFeedback({ kind: "success", message: result.mensaje });
      } else {
        setErrors(result.errores ?? {});
        setFeedback({ kind: "danger", message: result.error ?? Object.values(result.errores ?? {}).join(" ") });
      }
    });
  }

  return (
    <Card>
      <CardHeader><CardTitle>Nueva postulación</CardTitle><CardDescription>Registra o selecciona al candidato y confirma su vacante.</CardDescription></CardHeader>
      <CardBody className="d-flex flex-column gap-3">
        <Steps steps={steps} currentStep={step} />
        <p className="small text-muted mb-0">Paso {step} de 3: {steps[step - 1].title}</p>
        {feedback && <Alert variant={feedback.kind}>{feedback.message}</Alert>}
        {step === 1 && <div className="row g-3">
          {postulaciones.length > 0 && <div className="col-12">
            <Label htmlFor="existing-candidate">Seleccionar candidato registrado (opcional)</Label>
            <Select id="existing-candidate" value={existingCandidateId} onChange={(event) => {
              setExistingCandidateId(event.target.value);
              const candidate = postulaciones.find((item) => item.id === event.target.value);
              if (candidate) setForm((current) => ({ ...current, nombre: candidate.nombre, email: candidate.email, telefono: candidate.telefono ?? "" }));
              else setForm((current) => ({ ...current, nombre: "", email: "", telefono: "" }));
            }}>
              <option value="">Ingresar un candidato nuevo</option>
              {postulaciones.map((p) => <option key={p.id} value={p.id}>{p.nombre} — {p.email}</option>)}
            </Select>
            <div className="form-text">Un candidato ya vinculado no puede registrarse otra vez en este proceso.</div>
          </div>}
          <div className="col-12 col-md-6"><Label htmlFor="candidate-name">Nombre completo</Label><Input id="candidate-name" value={form.nombre} readOnly={Boolean(existingCandidateId)} isInvalid={Boolean(errors.nombre)} onChange={(e) => setForm({ ...form, nombre: e.target.value })} />{errors.nombre && <div className="text-danger small">{errors.nombre}</div>}</div>
          <div className="col-12 col-md-6"><Label htmlFor="candidate-email">Correo electrónico</Label><Input id="candidate-email" type="email" value={form.email} readOnly={Boolean(existingCandidateId)} isInvalid={Boolean(errors.email)} onChange={(e) => setForm({ ...form, email: e.target.value })} />{errors.email && <div className="text-danger small">{errors.email}</div>}</div>
          <div className="col-12 col-md-6"><Label htmlFor="candidate-phone">Teléfono (opcional)</Label><Input id="candidate-phone" value={form.telefono} onChange={(e) => setForm({ ...form, telefono: e.target.value })} /></div>
        </div>}
        {step === 2 && <div className="d-flex flex-column gap-3">
          {openVacancies.length === 0 ? <Alert variant="warning">No hay vacantes abiertas. <Link href="/publicar-vacantes-con-requisitos">Registrar una vacante</Link>.</Alert> : <div>
            <Label htmlFor="candidate-vacancy">Vacante</Label>
            <Select id="candidate-vacancy" value={form.vacanteId} isInvalid={Boolean(errors.vacanteId)} onChange={(e) => setForm({ ...form, vacanteId: e.target.value })}>
              <option value="">Selecciona una vacante</option>
              {openVacancies.map((v) => <option key={v.id} value={v.id}>{v.cargo || "Sin cargo"} — {v.area || "Sin área"} ({v.estado})</option>)}
            </Select>
            {errors.vacanteId && <div className="text-danger small">{errors.vacanteId}</div>}
          </div>}
          {selectedVacancy && <div className="border rounded p-3"><BadgeStatus status={selectedVacancy.estado === "Abierta" ? "active" : "inactive"} label={selectedVacancy.estado} /><p className="small mt-2 mb-0">Apertura: {selectedVacancy.fechaApertura || "Sin fecha"}</p></div>}
        </div>}
        {step === 3 && <div className="border rounded p-3"><p className="mb-2"><strong>Candidato:</strong> {form.nombre} — {form.email}</p><p className="mb-2"><strong>Vacante:</strong> {selectedVacancy?.cargo} — {selectedVacancy?.area}</p><BadgeStatus status="pending" label="Pendiente de confirmación" /></div>}
        <div className="d-flex flex-wrap gap-2">
          {step > 1 && <Button variant="outline" onClick={() => { setStep(step - 1); setFeedback(null); }} disabled={pending}>Atrás</Button>}
          {step < 3 ? <Button onClick={next} disabled={step === 2 && openVacancies.length === 0}>Siguiente</Button> : <Button onClick={submit} disabled={pending}>{pending ? "Guardando..." : "Confirmar registro"}</Button>}
        </div>
      </CardBody>
    </Card>
  );
}
