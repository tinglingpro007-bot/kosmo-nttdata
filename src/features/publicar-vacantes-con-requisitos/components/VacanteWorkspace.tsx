"use client";

import { useState } from "react";
import { Briefcase, CheckCircle2, User, Users } from "lucide-react";

import { BadgeStatus } from "@/components/ui/badge-status";
import {
  Card,
  CardBody,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Stat } from "@/components/ui/stat";
import { Tabs } from "@/components/ui/tabs";

import type { CandidatoView, HistorialView, VacanteView } from "../types";
import { CandidateForm } from "./CandidateForm";
import { VacanteDetailModal } from "./VacanteDetailModal";
import { VacanteForm } from "./VacanteForm";
import { VacanteList } from "./VacanteList";

interface VacanteWorkspaceProps {
  vacantes: VacanteView[];
  candidatos: CandidatoView[];
  historial: HistorialView[];
}

type Rol = "reclutador" | "rrhh" | "candidato";

export function VacanteWorkspace({
  vacantes,
  candidatos,
  historial,
}: VacanteWorkspaceProps) {
  const [rol, setRol] = useState<Rol>("reclutador");
  const [seleccionada, setSeleccionada] = useState<string | null>(null);
  const [candidatoId, setCandidatoId] = useState("");

  const vacanteSeleccionada = vacantes.find((v) => v.id === seleccionada) ?? null;
  const candidatoSeleccionado = candidatos.find((c) => c.id === candidatoId) ?? null;

  const totalAbiertas = vacantes.filter((v) => v.estado === "Abierta").length;
  const totalCerradas = vacantes.filter((v) => v.estado === "Cerrada").length;

  return (
    <div className="d-flex flex-column gap-4">
      <Tabs
        items={[
          { id: "reclutador", label: "Reclutador", icon: <Briefcase size={16} /> },
          { id: "rrhh", label: "Responsable de RRHH", icon: <Users size={16} /> },
          { id: "candidato", label: "Candidato", icon: <User size={16} /> },
        ]}
        activeId={rol}
        onChange={(id) => setRol(id as Rol)}
      />

      {rol === "reclutador" && (
        <div className="row g-3">
          <div className="col-12 col-lg-5">
            <div className="d-flex flex-column gap-3">
              <VacanteForm />
              <CandidateForm vacantes={vacantes} />
            </div>
          </div>
          <div className="col-12 col-lg-7">
            <VacanteList vacantes={vacantes} onSelect={setSeleccionada} />
          </div>
        </div>
      )}

      {rol === "rrhh" && (
        <div className="d-flex flex-column gap-3">
          <div className="row g-3">
            <div className="col-12 col-md-4">
              <Stat title="Vacantes totales" value={vacantes.length} icon={Briefcase} />
            </div>
            <div className="col-12 col-md-4">
              <Stat title="Abiertas" value={totalAbiertas} icon={Users} />
            </div>
            <div className="col-12 col-md-4">
              <Stat title="Cerradas" value={totalCerradas} icon={CheckCircle2} />
            </div>
          </div>
          <VacanteList vacantes={vacantes} onSelect={setSeleccionada} enableAreaFilter />
        </div>
      )}

      {rol === "candidato" && (
        <div className="row g-3">
          <div className="col-12 col-lg-6">
            <CandidateForm vacantes={vacantes} />
          </div>
          <div className="col-12 col-lg-6">
            <Card>
              <CardHeader>
                <CardTitle>Consulta tu postulación</CardTitle>
                <CardDescription>
                  Selecciona tu nombre para conocer el estado de tu postulación.
                </CardDescription>
              </CardHeader>
              <CardBody className="d-flex flex-column gap-3">
                {candidatos.length === 0 ? (
                  <EmptyState
                    icon={User}
                    title="Aún no hay candidatos registrados"
                    description="Cuando se registre tu postulación, podrás consultarla aquí."
                  />
                ) : (
                  <>
                    <div>
                      <Label htmlFor="candidato">Candidato</Label>
                      <Select
                        id="candidato"
                        value={candidatoId}
                        onChange={(e) => setCandidatoId(e.target.value)}
                      >
                        <option value="">Selecciona tu nombre</option>
                        {candidatos.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.nombre}
                          </option>
                        ))}
                      </Select>
                    </div>
                    {candidatoSeleccionado && (
                      <PostulacionDetalle
                        candidato={candidatoSeleccionado}
                        vacantes={vacantes}
                      />
                    )}
                  </>
                )}
              </CardBody>
            </Card>
          </div>
        </div>
      )}

      <VacanteDetailModal
        vacante={vacanteSeleccionada}
        historial={historial}
        onClose={() => setSeleccionada(null)}
      />
    </div>
  );
}

function PostulacionDetalle({
  candidato,
  vacantes,
}: {
  candidato: CandidatoView;
  vacantes: VacanteView[];
}) {
  const vacante = vacantes.find((v) => v.id === candidato.vacanteId);

  return (
    <div className="border rounded p-3 d-flex flex-column gap-3">
      <div className="d-flex align-items-center justify-content-between">
        <div>
          <div className="fw-semibold text-dark">{candidato.nombre}</div>
          <div className="text-muted small">{candidato.email}</div>
        </div>
        <BadgeStatus status="pending" label={candidato.estado} />
      </div>
      <div className="row g-2">
        <InfoItem
          label="Vacante"
          valor={vacante ? `${vacante.cargo} — ${vacante.area}` : "—"}
        />
        <InfoItem label="Estado de la vacante" valor={vacante ? vacante.estado : "—"} />
        <InfoItem label="Estado de la postulación" valor={candidato.estado} />
      </div>
    </div>
  );
}

function InfoItem({ label, valor }: { label: string; valor: string }) {
  return (
    <div className="col-12 col-md-4">
      <div className="text-secondary small text-uppercase mb-1">{label}</div>
      <div className="text-dark fw-medium">{valor}</div>
    </div>
  );
}
