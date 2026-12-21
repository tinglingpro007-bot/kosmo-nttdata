"use client";

import React, { useState } from "react";
import type { VacanteConCandidatos } from "../types";
import { ReclutadorView } from "./ReclutadorView";
import { CandidatoView } from "./CandidatoView";
import type { CandidatoHistorial } from "@/db/schema";

interface CandidateWorkflowWorkspaceProps {
  vacantes: VacanteConCandidatos[];
  historialGeneral: CandidatoHistorial[];
}

export function CandidateWorkflowWorkspace({ vacantes, historialGeneral }: CandidateWorkflowWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<string>("reclutador");

  return (
    <div>
      <div className="mb-4">
        <ul className="nav nav-tabs nav-fill">
          <li className="nav-item">
            <button
              className={`nav-link fw-semibold ${activeTab === "reclutador" ? "active bg-primary text-white" : "text-dark"}`}
              onClick={() => setActiveTab("reclutador")}
            >
              Perspectiva Reclutador (Gestión y Avance de Etapas)
            </button>
          </li>
          <li className="nav-item">
            <button
              className={`nav-link fw-semibold ${activeTab === "candidato" ? "active bg-primary text-white" : "text-dark"}`}
              onClick={() => setActiveTab("candidato")}
            >
              Perspectiva Candidato (Consulta de Estado)
            </button>
          </li>
        </ul>
      </div>

      {activeTab === "reclutador" ? (
        <ReclutadorView vacantes={vacantes} historialGeneral={historialGeneral} />
      ) : (
        <CandidatoView vacantes={vacantes} />
      )}
    </div>
  );
}
