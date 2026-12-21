import { BadgeStatus } from "@/components/ui/badge-status";

export function VacanteEstadoBadge({ estado }: { estado: string }) {
  if (estado === "Abierta") {
    return <BadgeStatus status="active" label="Abierta" />;
  }
  if (estado === "Cerrada") {
    return <BadgeStatus status="inactive" label="Cerrada" />;
  }
  return <BadgeStatus status={estado} label={estado} />;
}
