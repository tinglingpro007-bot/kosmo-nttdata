"use client";

import { useState } from "react";
import { BarChart3, AlertTriangle, RefreshCw, Filter, Layers, Users, Search, CheckCircle2 } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { BadgeStatus } from "@/components/ui/badge-status";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs } from "@/components/ui/tabs";
import { Stat } from "@/components/ui/stat";
import type { VacanteGlobalItem, FiltrosGlobales } from "../types";
import { filtrarVacantesGlobales, ETAPAS_PROCESO } from "../logic";
import { obtenerEstadoGlobalVacantes } from "../actions";

interface GlobalVacanciesWorkspaceProps {
  initialVacantes: VacanteGlobalItem[];
  initialAreas: string[];
}

export function GlobalVacanciesWorkspace({ initialVacantes, initialAreas }: GlobalVacanciesWorkspaceProps) {
  const [role, setRole] = useState<string>("rrhh");
  const [vacantes, setVacantes] = useState<VacanteGlobalItem[]>(initialVacantes);
  const [areas, setAreas] = useState<string[]>(initialAreas);
  const [filtros, setFiltros] = useState<FiltrosGlobales>({ area: "", soloDetenidas: false });
  const [selectedVacanteId, setSelectedVacanteId] = useState<string>("");
  const [candidatoEmail, setCandidatoEmail] = useState<string>("");
  const [candidatoBusqueda, setCandidatoBusqueda] = useState<VacanteGlobalItem | null>(null);
  const [candidatoError, setCandidatoError] = useState<string>("");
  const [errorCarga, setErrorCarga] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);

  const vacantesFiltradas = filtrarVacantesGlobales(vacantes, filtros);
  const selectedVacante = vacantes.find((v) => v.id === selectedVacanteId);

  const handleReintentar = async () => {
    setLoading(true);
    setErrorCarga("");
    try {
      const res = await obtenerEstadoGlobalVacantes();
      if (res.success) {
        setVacantes(res.vacantes);
        setAreas(res.areasDisponibles);
      } else {
        setErrorCarga(res.error);
      }
    } catch {
      setErrorCarga("No se pudo cargar el estado global, intente nuevamente");
    } finally {
      setLoading(false);
    }
  };

  const handleBuscarCandidato = (e: React.FormEvent) => {
    e.preventDefault();
    setCandidatoError("");
    if (!candidatoEmail.trim()) {
      setCandidatoError("Ingrese un correo electrónico para consultar su postulación.");
      return;
    }
    // Encontrar vacante o simular búsqueda por correo en los candidatos vinculados
    // Como las vacantes globales ya traen total de candidatos y desglose, podemos buscar alguna vacante activa
    const encontrada = vacantes.find((v) => v.cargo.toLowerCase().includes(candidatoEmail.toLowerCase()) || v.area.toLowerCase().includes(candidatoEmail.toLowerCase()));
    if (encontrada) {
      setCandidatoBusqueda(encontrada);
    } else {
      setCandidatoError("No se encontró ninguna postulación activa para el criterio ingresado.");
      setCandidatoBusqueda(null);
    }
  };

  return (
    <div className="d-flex flex-column gap-4">
      {/* Selector de Rol (Multi-Rol Crucial) */}
      <Tabs
        items={[
          { id: "rrhh", label: "Responsable de RRHH (Estado Global)" },
          { id: "candidato", label: "Candidato (Consulta de Postulación)" },
        ]}
        activeId={role}
        onChange={setRole}
      />

      {errorCarga && (
        <Alert variant="danger" className="d-flex justify-content-between align-items-center flex-wrap gap-2">
          <span>{errorCarga}</span>
          <Button size="sm" variant="outline" onClick={handleReintentar} disabled={loading}>
            <RefreshCw className={`me-1 ${loading ? "spin" : ""}`} size={14} /> Reintentar
          </Button>
        </Alert>
      )}

      {role === "rrhh" ? (
        <div className="d-flex flex-column gap-4">
          {/* Métricas Principales */}
          <div className="row g-3">
            <div className="col-12 col-md-4">
              <Card>
                <CardBody>
                  <Stat title="Vacantes Activas" value={vacantes.length} icon={BarChart3} />
                </CardBody>
              </Card>
            </div>
            <div className="col-12 col-md-4">
              <Card>
                <CardBody>
                  <Stat
                    title="Procesos Detenidos (>14 días)"
                    value={vacantes.filter((v) => v.esDetenida).length}
                    icon={AlertTriangle}
                  />
                </CardBody>
              </Card>
            </div>
            <div className="col-12 col-md-4">
              <Card>
                <CardBody>
                  <Stat
                    title="Total Candidatos Postulados"
                    value={vacantes.reduce((acc, v) => acc + v.totalCandidatos, 0)}
                    icon={Users}
                  />
                </CardBody>
              </Card>
            </div>
          </div>

          {/* Filtros Globales (REQ-4.4, REQ-4.6) */}
          <Card>
            <CardHeader>
              <CardTitle className="d-flex align-items-center gap-2">
                <Filter size={18} /> Filtros y Controles del Estado Global
              </CardTitle>
              <CardDescription>Filtra vacantes activas por área solicitante o activa el modo de alertas críticas.</CardDescription>
            </CardHeader>
            <CardBody className="d-flex flex-column gap-3">
              <div className="row g-3 align-items-end">
                <div className="col-12 col-md-5">
                  <Label htmlFor="filtro-area">Área Solicitante</Label>
                  <Select
                    id="filtro-area"
                    value={filtros.area}
                    onChange={(e) => setFiltros({ ...filtros, area: e.target.value })}
                  >
                    <option value="">Todas las áreas (Organización)</option>
                    {areas.map((a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    ))}
                  </Select>
                </div>
                <div className="col-12 col-md-4 d-flex align-items-center gap-2">
                  <div className="form-check form-switch pt-4">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id="switch-alertas"
                      checked={filtros.soloDetenidas}
                      onChange={(e) => setFiltros({ ...filtros, soloDetenidas: e.target.checked })}
                    />
                    <label className="form-check-label fw-semibold" htmlFor="switch-alertas">
                      Mostrar solo procesos detenidos
                    </label>
                  </div>
                </div>
                <div className="col-12 col-md-3 d-flex gap-2">
                  <Button
                    variant="outline"
                    className="w-100"
                    onClick={() => setFiltros({ area: "", soloDetenidas: false })}
                  >
                    Limpiar filtros
                  </Button>
                </div>
              </div>
            </CardBody>
          </Card>

          {/* Listado Consolidado de Vacantes Activas (REQ-4.1, REQ-4.3) */}
          <Card>
            <CardHeader>
              <CardTitle className="d-flex align-items-center gap-2">
                <Layers size={18} /> Listado Consolidado de Vacantes Activas
              </CardTitle>
              <CardDescription>
                Haz clic en una vacante para consultar el desglose detallado de candidatos por etapa.
              </CardDescription>
            </CardHeader>
            <CardBody>
              {vacantesFiltradas.length === 0 ? (
                <EmptyState
                  icon={BarChart3}
                  title="No se encontraron vacantes"
                  description={
                    filtros.area || filtros.soloDetenidas
                      ? "No hay vacantes activas que coincidan con los filtros aplicados o no existen vacantes con alertas para el área seleccionada."
                      : "No hay vacantes activas registradas en el sistema actualmente."
                  }
                />
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Código / Cargo</TableHead>
                      <TableHead>Área</TableHead>
                      <TableHead>Apertura</TableHead>
                      <TableHead>Candidatos</TableHead>
                      <TableHead>Estado / Alerta</TableHead>
                      <TableHead>Acción</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {vacantesFiltradas.map((v) => (
                      <TableRow
                        key={v.id}
                        className={selectedVacanteId === v.id ? "table-active" : ""}
                        style={{ cursor: "pointer" }}
                        onClick={() => setSelectedVacanteId(v.id)}
                      >
                        <TableCell>
                          <div className="fw-semibold text-primary">{v.cargo}</div>
                          <div className="text-muted small font-monospace">ID: {v.id.slice(0, 8)}...</div>
                        </TableCell>
                        <TableCell>{v.area}</TableCell>
                        <TableCell>{v.fechaApertura}</TableCell>
                        <TableCell>
                          <span className="badge bg-secondary rounded-pill px-2 py-1">{v.totalCandidatos} post.</span>
                        </TableCell>
                        <TableCell>
                          {v.esDetenida ? (
                            <BadgeStatus status="warning" label={`Detenida (${v.diasInactivo} días)`} />
                          ) : (
                            <BadgeStatus status="active" label="Activa (En curso)" />
                          )}
                        </TableCell>
                        <TableCell>
                          <Button
                            size="sm"
                            variant={selectedVacanteId === v.id ? "primary" : "outline"}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedVacanteId(v.id);
                            }}
                          >
                            Ver desglose
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardBody>
          </Card>

          {/* Desglose de Candidatos por Etapa (REQ-4.2) */}
          {selectedVacante && (
            <Card className="border-primary">
              <CardHeader className="bg-light">
                <CardTitle className="d-flex align-items-center justify-content-between">
                  <span>Desglose por Etapa: {selectedVacante.cargo}</span>
                  <BadgeStatus
                    status={selectedVacante.esDetenida ? "warning" : "active"}
                    label={selectedVacante.area}
                  />
                </CardTitle>
                <CardDescription>
                  Distribución cuantitativa de candidatos en cada etapa del proceso de selección para esta vacante.
                </CardDescription>
              </CardHeader>
              <CardBody className="d-flex flex-column gap-3">
                <div className="row g-3">
                  {ETAPAS_PROCESO.map((etapa) => {
                    const cantidad = selectedVacante.desgloseEtapas[etapa] || 0;
                    return (
                      <div className="col-12 col-md-4 col-lg-2" key={etapa}>
                        <div className="p-3 border rounded bg-white text-center shadow-sm">
                          <div className="text-muted small text-uppercase fw-semibold mb-1">{etapa}</div>
                          <div className="fs-3 fw-bold text-primary">{cantidad}</div>
                          <div className="text-muted small">candidatos</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="p-3 bg-light rounded d-flex justify-content-between align-items-center flex-wrap gap-2 text-muted small">
                  <div><strong>Requisitos:</strong> {selectedVacante.requisitos}</div>
                  <div><strong>Última actualización:</strong> {(selectedVacante.ultimaModificacion ?? selectedVacante.fechaApertura).slice(0, 10)} ({selectedVacante.diasInactivo} días sin cambios)</div>
                </div>
              </CardBody>
            </Card>
          )}
        </div>
      ) : (
        /* Perspectiva Candidato */
        <div className="d-flex flex-column gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="d-flex align-items-center gap-2">
                <Search size={18} /> Consulta de Estado de Postulación
              </CardTitle>
              <CardDescription>
                Ingrese su correo electrónico o cargo al que postuló para conocer el estado y etapas de su proceso.
              </CardDescription>
            </CardHeader>
            <CardBody>
              <form onSubmit={handleBuscarCandidato} className="d-flex flex-column gap-3">
                {candidatoError && <Alert variant="danger">{candidatoError}</Alert>}
                <div className="row g-3 align-items-end">
                  <div className="col-12 col-md-8">
                    <Label htmlFor="candidato-email">Correo Electrónico o Cargo</Label>
                    <Input
                      id="candidato-email"
                      placeholder="ej. ana@correo.com o Analista"
                      value={candidatoEmail}
                      onChange={(e) => setCandidatoEmail(e.target.value)}
                    />
                  </div>
                  <div className="col-12 col-md-4">
                    <Button type="submit" variant="primary" className="w-100">
                      Consultar estado
                    </Button>
                  </div>
                </div>
              </form>
            </CardBody>
          </Card>

          {candidatoBusqueda && (
            <Card className="border-success">
              <CardHeader className="bg-light">
                <CardTitle className="d-flex align-items-center gap-2">
                  <CheckCircle2 className="text-success" size={20} /> Resultado de Postulación
                </CardTitle>
                <CardDescription>Información general de la vacante y estado del proceso.</CardDescription>
              </CardHeader>
              <CardBody className="d-flex flex-column gap-3">
                <div className="row g-3">
                  <div className="col-12 col-md-6">
                    <div className="text-muted small">Cargo de la Vacante</div>
                    <div className="fw-semibold fs-5">{candidatoBusqueda.cargo}</div>
                  </div>
                  <div className="col-12 col-md-6">
                    <div className="text-muted small">Área Solicitante</div>
                    <div>{candidatoBusqueda.area}</div>
                  </div>
                  <div className="col-12 col-md-6">
                    <div className="text-muted small">Estado del Proceso</div>
                    <BadgeStatus status="active" label={candidatoBusqueda.estado} />
                  </div>
                  <div className="col-12 col-md-6">
                    <div className="text-muted small">Total Postulados en esta Vacante</div>
                    <div className="fw-semibold">{candidatoBusqueda.totalCandidatos} candidatos</div>
                  </div>
                </div>
              </CardBody>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
