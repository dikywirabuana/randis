import { Badge } from "@/components/ui/badge";
import { STATUS_LABELS, type UsageStatus } from "@/types";

const variantMap: Record<UsageStatus, "default" | "warning" | "danger" | "success"> = {
  belum: "default",
  sebagian: "warning",
  habis: "danger",
  over: "danger",
};

export function StatusBadge({ status }: { status: UsageStatus }) {
  return <Badge variant={variantMap[status]}>{STATUS_LABELS[status]}</Badge>;
}
