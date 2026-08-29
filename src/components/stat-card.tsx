import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "default",
  onClick,
}: {
  label: string;
  value: string;
  hint?: string;
  icon: LucideIcon;
  tone?: "default" | "accent" | "success" | "warning" | "danger";
  onClick?: () => void;
}) {
  const tones = {
    default: "bg-bg-subtle text-fg-muted",
    accent: "bg-accent-soft text-accent",
    success: "bg-success-soft text-success",
    warning: "bg-warning-soft text-warning",
    danger: "bg-danger-soft text-danger",
  };

  const card = (
    <Card
      className={cn(
        "overflow-hidden",
        onClick &&
          "cursor-pointer transition-colors hover:border-accent/50 hover:bg-bg-subtle/40",
      )}
    >
      <CardContent className="p-4 md:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-medium text-fg-muted uppercase tracking-wide">{label}</p>
            <p className="mt-1.5 text-lg md:text-xl font-semibold tabular tracking-tight text-fg truncate">
              {value}
            </p>
            {hint && <p className="mt-1 text-xs text-fg-subtle">{hint}</p>}
          </div>
          <div
            className={cn(
              "flex size-10 shrink-0 items-center justify-center rounded-[var(--radius-md)]",
              tones[tone],
            )}
          >
            <Icon className="size-4" />
          </div>
        </div>
      </CardContent>
    </Card>
  );

  if (!onClick) return card;

  return (
    <button type="button" onClick={onClick} className="block w-full text-left">
      {card}
    </button>
  );
}