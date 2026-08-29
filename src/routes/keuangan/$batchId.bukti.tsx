import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Printer } from "lucide-react";
import { BuktiPerbaikanSheet, PengajuanToolbar } from "@/components/pengajuan-docs";
import { Button } from "@/components/ui/button";
import { resolvePengajuanLines } from "@/lib/pengajuan";
import { useFleetStore } from "@/lib/store";

export const Route = createFileRoute("/keuangan/$batchId/bukti")({
  component: BuktiPerbaikanPage,
});

function BuktiPerbaikanPage() {
  const { batchId } = Route.useParams();
  const batch = useFleetStore((s) => (s.financeBatches ?? []).find((b) => b.id === batchId));
  const usages = useFleetStore((s) => s.usages);
  const vehicles = useFleetStore((s) => s.vehicles);

  if (!batch) {
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <h2 className="text-xl font-semibold">Bukti tidak ditemukan</h2>
        <Button asChild variant="accent" className="mt-4">
          <Link to="/keuangan">Kembali ke pengajuan</Link>
        </Button>
      </div>
    );
  }

  const lines = resolvePengajuanLines(batch.usageIds, usages, vehicles);

  return (
    <div className="mx-auto max-w-5xl space-y-4">
      <PengajuanToolbar>
        <Button asChild variant="outline" size="sm">
          <Link to="/keuangan/$batchId" params={{ batchId }}>
            <ArrowLeft className="size-4" />
            Kembali ke surat
          </Link>
        </Button>
        <Button variant="accent" size="sm" onClick={() => window.print()}>
          <Printer className="size-4" />
          Cetak bukti perbaikan
        </Button>
      </PengajuanToolbar>

      <BuktiPerbaikanSheet batch={batch} lines={lines} />
    </div>
  );
}
