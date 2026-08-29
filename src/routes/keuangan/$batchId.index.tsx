import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, CheckCircle2, Printer } from "lucide-react";
import { toast } from "sonner";
import {
  BuktiPerbaikanSheet,
  PengajuanToolbar,
  SuratPengajuanSheet,
} from "@/components/pengajuan-docs";
import { Button } from "@/components/ui/button";
import { useAccess } from "@/lib/auth/access-context";
import { resolvePengajuanLines } from "@/lib/pengajuan";
import { useFleetStore } from "@/lib/store";

export const Route = createFileRoute("/keuangan/$batchId/")({
  component: SuratPengajuanPage,
});

function SuratPengajuanPage() {
  const { batchId } = Route.useParams();
  const { canEdit } = useAccess();
  const batch = useFleetStore((s) => (s.financeBatches ?? []).find((b) => b.id === batchId));
  const usages = useFleetStore((s) => s.usages);
  const vehicles = useFleetStore((s) => s.vehicles);
  const updateFinanceBatch = useFleetStore((s) => s.updateFinanceBatch);

  if (!batch) {
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <h2 className="text-xl font-semibold">Surat tidak ditemukan</h2>
        <p className="mt-2 text-sm text-fg-muted">Pengajuan ini mungkin sudah dihapus.</p>
        <Button asChild variant="accent" className="mt-4">
          <Link to="/keuangan">Kembali ke pengajuan</Link>
        </Button>
      </div>
    );
  }

  const lines = resolvePengajuanLines(batch.usageIds, usages, vehicles);

  function tandaiDiajukan() {
    if (!canEdit) return;
    updateFinanceBatch(batchId, { status: "diajukan" });
    toast.success("Ditandai sudah diajukan ke bagian keuangan");
  }

  return (
    <div className="mx-auto max-w-5xl space-y-4">
      <PengajuanToolbar>
        <Button asChild variant="outline" size="sm">
          <Link to="/keuangan">
            <ArrowLeft className="size-4" />
            Daftar pengajuan
          </Link>
        </Button>
        <Button variant="accent" size="sm" onClick={() => window.print()}>
          <Printer className="size-4" />
          Cetak surat + bukti
        </Button>
        <Button asChild variant="outline" size="sm">
          <Link to="/keuangan/$batchId/bukti" params={{ batchId }}>
            Halaman berikutnya
            <ArrowRight className="size-4" />
          </Link>
        </Button>
        {canEdit && batch.status === "draft" && (
          <Button variant="soft" size="sm" onClick={tandaiDiajukan}>
            <CheckCircle2 className="size-4" />
            Tandai sudah diajukan
          </Button>
        )}
      </PengajuanToolbar>

      <SuratPengajuanSheet batch={batch} lines={lines} />

      <div className="print-only hidden print:block print-break-before">
        <BuktiPerbaikanSheet batch={batch} lines={lines} />
      </div>
    </div>
  );
}
