import { Badge } from "@/components/ui/badge";
import { parseWorkflow, WORKFLOW_LABELS, type UsageWorkflow } from "@/lib/workflow";

const VARIANT: Record<UsageWorkflow, "default" | "accent" | "success" | "warning" | "danger" | "info"> = {
  draft: "default",
  diajukan: "warning",
  diverifikasi: "info",
  posted: "success",
  ditolak: "danger",
};

export function WorkflowBadge({ value }: { value?: string }) {
  const wf = parseWorkflow(value);
  return <Badge variant={VARIANT[wf]}>{WORKFLOW_LABELS[wf]}</Badge>;
}
