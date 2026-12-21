"use client";

import { useMemo, useState } from "react";
import { Briefcase, Eye, Filter, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardBody,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { filtrarPorArea } from "../logic";
import type { VacanteView } from "../types";
import { VacanteEstadoBadge } from "./VacanteEstadoBadge";

interface VacanteListProps {
  vacantes: VacanteView[];
  onSelect?: (id: string) => void;
  enableAreaFilter?: boolean;
}

export function VacanteList({
  vacantes,
  onSelect,
  enableAreaFilter = false,
}: VacanteListProps) {
  const [areaSeleccionada, setAreaSeleccionada] = useState("");
  const [areaAplicada, setAreaAplicada] = useState("");
  const [busqueda, setBusqueda] = useState("");

  const areas = useMemo(() => {
    const conjunto = new Set(
      vacantes.map((v) => v.area.trim()).filter((area) => area.length > 0),
    );
    return Array.from(conjunto).sort();
  }, [vacantes]);

  const filtradasPorArea = useMemo(
    () => (enableAreaFilter ? filtrarPorArea(vacantes, areaAplicada) : vacantes),
    [vacantes, areaAplicada, enableAreaFilter],
  );

  const filtradas = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    if (!q) return filtradasPorArea;
    return filtradasPorArea.filter((v) =>
      [v.cargo, v.area, v.requisitos].some((campo) =>
        campo.toLowerCase().includes(q),
      ),
    );
  }, [filtradasPorArea, busqueda]);

  const sinResultadosPorFiltro =
    enableAreaFilter && areaAplicada !== "" && filtradasPorArea.length === 0;

  return (
    <Card className="h-100">
      <CardHeader>
        <div className="d-flex align-items-center gap-2">
          <Search size={18} className="text-primary" />
          <CardTitle>Vacantes registradas</CardTitle>
        </div>
        <CardDescription>Consulta y abre el detalle de cada vacante.</CardDescription>
      </CardHeader>
      <CardBody>
        <div className="d-flex flex-column flex-md-row gap-3 align-items-md-end mb-3">
          <div className="flex-grow-1">
            <Label htmlFor="busqueda">Buscar</Label>
            <Input
              id="busqueda"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar por cargo, área o requisitos"
            />
          </div>
          {enableAreaFilter && (
            <>
              <div className="flex-grow-1">
                <Label htmlFor="filtroArea">Filtrar por área</Label>
                <Select
                  id="filtroArea"
                  value={areaSeleccionada}
                  onChange={(e) => setAreaSeleccionada(e.target.value)}
                >
                  <option value="">Todas las áreas</option>
                  {areas.map((area) => (
                    <option key={area} value={area}>
                      {area}
                    </option>
                  ))}
                </Select>
              </div>
              <Button variant="secondary" onClick={() => setAreaAplicada(areaSeleccionada)}>
                <Filter size={16} /> Aplicar filtro
              </Button>
              {areaAplicada && (
                <Button
                  variant="light"
                  onClick={() => {
                    setAreaAplicada("");
                    setAreaSeleccionada("");
                  }}
                >
                  Limpiar
                </Button>
              )}
            </>
          )}
        </div>

        {vacantes.length === 0 ? (
          <EmptyState
            icon={Briefcase}
            title="Aún no hay vacantes registradas"
            description="Registra una nueva vacante para comenzar el proceso de selección."
          />
        ) : sinResultadosPorFiltro ? (
          <EmptyState
            icon={Search}
            title="No se encontraron vacantes para el área seleccionada"
            description="Prueba con otra área o limpia el filtro."
          />
        ) : filtradas.length === 0 ? (
          <EmptyState
            icon={Search}
            title="Sin resultados"
            description="No hay vacantes que coincidan con la búsqueda."
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Cargo</TableHead>
                <TableHead>Área</TableHead>
                <TableHead>Requisitos</TableHead>
                <TableHead>Fecha de apertura</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtradas.map((v) => (
                <TableRow
                  key={v.id}
                  style={{ cursor: onSelect ? "pointer" : "default" }}
                  onClick={() => onSelect?.(v.id)}
                >
                  <TableCell className="fw-semibold text-dark">{v.cargo}</TableCell>
                  <TableCell>{v.area}</TableCell>
                  <TableCell className="text-muted" style={{ maxWidth: "16rem" }}>
                    {v.requisitos}
                  </TableCell>
                  <TableCell>{v.fechaApertura}</TableCell>
                  <TableCell>
                    <VacanteEstadoBadge estado={v.estado} />
                  </TableCell>
                  <TableCell className="text-end">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelect?.(v.id);
                      }}
                    >
                      <Eye size={14} /> Ver detalle
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardBody>
    </Card>
  );
}
