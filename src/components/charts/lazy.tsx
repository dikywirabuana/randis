import { Component, lazy, Suspense, type ComponentType, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import type {
  CategoryBarRow,
  CostBarRow,
  MonthLineRow,
  MonthlyBarRow,
  PieSlice,
  UnitMonthRow,
} from "./fleet-charts";

function ChartSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex items-center justify-center rounded-[var(--radius-md)] bg-bg-subtle/80",
        className,
      )}
      role="status"
      aria-label="Memuat grafik…"
    >
      <div className="flex flex-col items-center gap-2">
        <div className="h-2 w-24 animate-pulse rounded-full bg-border" />
        <div className="h-2 w-16 animate-pulse rounded-full bg-border/70" />
        <span className="text-[10px] text-fg-subtle">Memuat grafik…</span>
      </div>
    </div>
  );
}

class ChartErrorBoundary extends Component<
  { children: ReactNode; fallbackClass: string },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed) {
      return (
        <div
          className={cn(
            "flex items-center justify-center text-xs text-fg-muted",
            this.props.fallbackClass,
          )}
        >
          Grafik tidak dapat ditampilkan
        </div>
      );
    }
    return this.props.children;
  }
}

function withChartLazy<P extends object>(
  loader: () => Promise<{ default: ComponentType<P> }>,
  skeletonClass: string,
) {
  const LazyComp = lazy(loader);
  return function LazyChartWrapper(props: P) {
    return (
      <ChartErrorBoundary fallbackClass={skeletonClass}>
        <Suspense fallback={<ChartSkeleton className={skeletonClass} />}>
          <LazyComp {...props} />
        </Suspense>
      </ChartErrorBoundary>
    );
  };
}

export const StatusPieChart = withChartLazy<{ data: PieSlice[] }>(
  () => import("./fleet-charts").then((m) => ({ default: m.StatusPieChart })),
  "h-48",
);

export const CategoryBarChart = withChartLazy<{ data: CategoryBarRow[] }>(
  () => import("./fleet-charts").then((m) => ({ default: m.CategoryBarChart })),
  "h-64",
);

export const MonthlyBarChart = withChartLazy<{ data: MonthlyBarRow[] }>(
  () => import("./fleet-charts").then((m) => ({ default: m.MonthlyBarChart })),
  "h-72 min-h-[16rem]",
);

export const DamageAreaPieChart = withChartLazy<{ data: PieSlice[] }>(
  () => import("./fleet-charts").then((m) => ({ default: m.DamageAreaPieChart })),
  "h-52",
);

export const DamageCostBarChart = withChartLazy<{ data: CostBarRow[] }>(
  () => import("./fleet-charts").then((m) => ({ default: m.DamageCostBarChart })),
  "h-60",
);

export const DamageMonthLineChart = withChartLazy<{ data: MonthLineRow[] }>(
  () => import("./fleet-charts").then((m) => ({ default: m.DamageMonthLineChart })),
  "h-60",
);

export const UnitMonthlyBarChart = withChartLazy<{ data: UnitMonthRow[] }>(
  () => import("./fleet-charts").then((m) => ({ default: m.UnitMonthlyBarChart })),
  "h-40",
);

export type {
  CategoryBarRow,
  CostBarRow,
  MonthLineRow,
  MonthlyBarRow,
  PieSlice,
  UnitMonthRow,
};
