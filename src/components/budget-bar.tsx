import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

export function BudgetBar({
  progress,
  className,
  showLabel = true,
  size = "md",
}: {
  progress: number;
  className?: string;
  showLabel?: boolean;
  size?: "sm" | "md" | "lg";
}) {
  const indicator =
    progress >= 100
      ? "bg-danger"
      : progress >= 70
        ? "bg-warning"
        : "bg-accent";

  return (
    <div className={cn("flex items-center gap-3", className)}>
      <Progress
        value={Math.min(100, progress)}
        className={cn(size === "sm" && "h-1.5", size === "lg" && "h-3")}
        indicatorClassName={indicator}
      />
      {showLabel && (
        <span className="tabular text-xs font-medium text-fg-muted w-10 text-right shrink-0">
          {progress}%
        </span>
      )}
    </div>
  );
}
