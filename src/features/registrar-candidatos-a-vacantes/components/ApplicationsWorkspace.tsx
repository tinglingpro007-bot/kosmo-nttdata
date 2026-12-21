"use client";

import { useState } from "react";
import { Users } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { BadgeStatus } from "@/components/ui/badge-status";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs } from "@/components/ui/tabs";
import { Timeline, TimelineItem } from "@/components/ui/timeline";
import type { ApplicationView, VacancyView } from "../types";
import { RegistrationForm } from "./RegistrationForm";

function applicationStatus(estado: string): "pending" | "in_progress" | "completed" | "rejected" {
  const normalized = estado.trim().toLowerCase();
  if (normalized === "rechazado" || normalized === "rechazada") return "rejected";
  if (normalized === "contratado" || normalized === "contratada") return "completed";
  if (normalized === "postulado" || normalized === "postulada") return "pending";
  return "in_progress";
}

function ApplicationDetail({ application }: { application: ApplicationView }) {
  return <Card>
    <CardHeader><CardTitle>Detalle de la postulación</CardTitle><CardDescription>Información vinculada y fecha de registro.</CardDescription></CardHeader>
    <CardBody className="d-flex flex-column gap-3">
      <div className="d-flex justify-content-between align-items-start gap-2 flex-wrap"><strong>{application.nombre}</strong><BadgeStatus status={applicationStatus(application.estado)} label={application.estado} /></div>
      <div className="row g-3">
        <div className="col-12 col-md-6"><div className="text-muted small">Vacante vinculada</div><div>{application.vacante?.cargo ?? "Vacante no disponible"}</div></div>
        <div className="col-12 col-md-6"><div className="text-muted small">Área solicitante</div><div>{application.vacante?.area || "No disponible"}</div></div>
        <div className="col-12 col-md-6"><div className="text-muted small">Estado de la vacante</div><BadgeStatus status={application.vacante?.estado === "Abierta" ? "active" : "inactive"} label={application.vacante?.estado ?? "No disponible"} /></div>
      </div>
      <Timeline><TimelineItem title="Postulación registrada" timestamp={application.createdAt.slice(0, 10)} description="El candidato fue vinculado a la vacante." /></Timeline>
    </CardBody>
  </Card>;
}

export function ApplicationsWorkspace({ vacantes, postulaciones }: { vacantes: VacancyView[]; postulaciones: ApplicationView[] }) {
  const [role, setRole] = useState("reclutador");
  const [selectedId, setSelectedId] = useState("");
  const [candidateId, setCandidateId] = useState("");
  const selected = postulaciones.find((p) => p.id === selectedId);
  const candidate = postulaciones.find((p) => p.id === candidateId);

  return <div className="d-flex flex-column gap-4">
    <Tabs items={[{ id: "reclutador", label: "Reclutador" }, { id: "candidato", label: "Candidato" }]} activeId={role} onChange={setRole} />
    {role === "reclutador" ? <>
      <RegistrationForm vacantes={vacantes} postulaciones={postulaciones} />
      <Card><CardHeader><CardTitle>Postulaciones registradas</CardTitle><CardDescription>Consulta el candidato, la vacante vinculada y el estado actual.</CardDescription></CardHeader><CardBody>
        {postulaciones.length === 0 ? <EmptyState icon={Users} title="Sin postulaciones" description="Registra un candidato para comenzar el seguimiento." /> :
          <Table><TableHeader><TableRow><TableHead>Candidato</TableHead><TableHead>Vacante vinculada</TableHead><TableHead>Estado</TableHead><TableHead>Detalle</TableHead></TableRow></TableHeader><TableBody>
            {postulaciones.map((p) => <TableRow key={p.id}><TableCell><div className="fw-semibold">{p.nombre}</div><div className="text-muted small">{p.email}</div></TableCell><TableCell>{p.vacante ? `${p.vacante.cargo} — ${p.vacante.area}` : "Vacante no disponible"}</TableCell><TableCell><BadgeStatus status={applicationStatus(p.estado)} label={p.estado} /></TableCell><TableCell><Button size="sm" variant="outline" onClick={() => setSelectedId(p.id)}>Ver detalle</Button></TableCell></TableRow>)}
          </TableBody></Table>}
      </CardBody></Card>
      {selected && <ApplicationDetail application={selected} />}
    </> : <>
      <Card><CardHeader><CardTitle>Consulta de postulación</CardTitle><CardDescription>Selecciona una postulación registrada para consultar su vacante y estado.</CardDescription></CardHeader><CardBody className="d-flex flex-column gap-3">
        <Alert variant="info">Esta vista de demostración no verifica la identidad del candidato.</Alert>
        {postulaciones.length === 0 ? <EmptyState icon={Users} title="Sin postulaciones" description="Cuando se registre una postulación podrás consultar su estado aquí." /> : <div><Label htmlFor="candidate-lookup">Candidato</Label><Select id="candidate-lookup" value={candidateId} onChange={(e) => setCandidateId(e.target.value)}><option value="">Selecciona un candidato</option>{postulaciones.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}</Select></div>}
      </CardBody></Card>
      {candidate && <ApplicationDetail application={candidate} />}
    </>}
  </div>;
}
