import { Badge } from "@/components/ui/badge";
import { dueCountdownText, dueStatusLabel } from "@/lib/tax";
import type { DueStatus } from "@/types";

const variantMap: Record<DueStatus, "danger" | "warning" | "info" | "success"> = {
  terlambat: "danger",
  segera: "warning",
  mendatang: "info",
  aman: "success",
};

export function DueBadge({
  status,
  due,
  compact,
}: {
  status: DueStatus;
  due?: string;
  compact?: boolean;
}) {
  return (
    <Badge variant={variantMap[status]} className="whitespace-nowrap">
      {compact ? dueStatusLabel(status).split(" ")[0] : dueStatusLabel(status)}
      {due && status !== "aman" ? ` · ${dueCountdownText(due)}` : ""}
    </Badge>
  );
}
