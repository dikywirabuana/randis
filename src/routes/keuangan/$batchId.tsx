import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/keuangan/$batchId")({
  component: KeuanganBatchLayout,
});

function KeuanganBatchLayout() {
  return <Outlet />;
}
