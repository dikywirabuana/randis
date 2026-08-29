import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2, ShieldCheck, XCircle } from "lucide-react";
import { toast } from "sonner";
import { AttachmentList } from "@/components/attachment-picker";
import { WorkflowBadge } from "@/components/workflow-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAccess } from "@/lib/auth/access-context";
import { formatDate, formatRp } from "@/lib/format";
import { upsertServerUsage } from "@/lib/server/usages.fns";
import { useFleetStore } from "@/lib/store";
import { nextWorkflow, parseWorkflow, WORKFLOW_HINTS, type UsageWorkflow } from "@/lib/workflow";

export const Route = createFileRoute("/verifikasi")({ component: VerifikasiPage });

const TABS: { id: UsageWorkflow | "antrian"; label: string }[] = [
  { id: "antrian", label: "Antrian" },
  { id: "diajukan", label: "Diajukan" },
  { id: "diverifikasi", label: "Diverifikasi" },
  { id: "draft", label: "Draft" },
  { id: "ditolak", label: "Ditolak" },
  { id: "posted", label: "Posted" },
];

function VerifikasiPage() {
  const { canVerify, canEdit, isAdmin, roleLabel } = useAccess();
  const usages = useFleetStore((s) => s.usages);
  const vehicles = useFleetStore((s) => s.vehicles);
  const updateUsage = useFleetStore((s) => s.updateUsage);
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("antrian");

  const rows = useMemo(() => {
    const map = new Map(vehicles.map((v) => [v.id, v]));
    return usages
      .map((u) => ({ u, v: map.get(u.vehicleId), wf: parseWorkflow(u.workflow) }))
      .sort((a, b) => (b.u.createdAt || "").localeCompare(a.u.createdAt || ""));
  }, [usages, vehicles]);

  const shown = rows.filter(({ wf }) => {
    if (tab === "antrian") return wf === "diajukan" || wf === "diverifikasi";
    return wf === tab;
  });

  function apply(id: string, action: "submit" | "verify" | "post" | "reject" | "revise") {
    const cur = usages.find((x) => x.id === id);
    if (!cur) return;
    const next = nextWorkflow(parseWorkflow(cur.workflow), action);
    if (!next) {
      toast.error("Langkah tidak valid untuk status ini");
      return;
    }
    if (action === "verify" && !canVerify) {
      toast.error("Hanya verifikator / admin yang boleh memverifikasi");
      return;
    }
    if (action === "post" && !isAdmin) {
      toast.error("Hanya admin yang boleh posting (potong pagu)");
      return;
    }
    if ((action === "submit" || action === "revise") && !canEdit) {
      toast.error("Tidak berhak mengajukan");
      return;
    }
    updateUsage(id, { workflow: next });
    const saved = useFleetStore.getState().usages.find((x) => x.id === id);
    if (saved) void upsertServerUsage({ data: { usage: saved } }).catch(() => null);
    toast.success(
      action === "post"
        ? "Posted — pagu terpotong"
        : action === "reject"
          ? "Ditolak"
          : action === "verify"
            ? "Diverifikasi"
            : "Status diperbarui",
    );
  }

  if (!canVerify && !canEdit && !isAdmin) {
    return (
      <div className="mx-auto max-w-lg py-16 text-center">
        <h2 className="text-xl font-semibold">Akses terbatas</h2>
        <p className="mt-2 text-sm text-fg-muted">
          Role {roleLabel} hanya melihat laporan. Verifikasi dilakukan operator / verifikator / admin.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div>
        <p className="text-xs font-medium uppercase tracking-wider text-accent">Workflow</p>
        <h2 className="mt-1 text-2xl font-semibold tracking-tight">Verifikasi & Posting</h2>
        <p className="mt-1 text-sm text-fg-muted">
          Draft → Diajukan → Diverifikasi → Posted. Hanya status Posted yang memotong pagu.
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {TABS.map((t) => (
          <Button
            key={t.id}
            size="sm"
            variant={tab === t.id ? "accent" : "outline"}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </Button>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{shown.length} transaksi</CardTitle>
          <CardDescription>Peran Anda: {roleLabel}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-0 divide-y divide-border">
          {shown.length === 0 && (
            <p className="py-8 text-center text-sm text-fg-muted">Tidak ada transaksi di tab ini.</p>
          )}
          {shown.map(({ u, v, wf }) => (
            <div key={u.id} className="py-3 space-y-2">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      to="/kendaraan/$id"
                      params={{ id: u.vehicleId }}
                      className="font-semibold hover:underline"
                    >
                      {v?.plat ?? "—"}
                    </Link>
                    <WorkflowBadge value={wf} />
                  </div>
                  <p className="text-sm text-fg">
                    {u.jenisServis} · {formatDate(u.tanggal)}
                  </p>
                  <p className="text-xs text-fg-muted">
                    {u.nomorNota} · {WORKFLOW_HINTS[wf]}
                    {u.createdBy ? ` · oleh ${u.createdBy}` : ""}
                  </p>
                </div>
                <p className="tabular font-semibold">{formatRp(u.biaya)}</p>
              </div>
              <AttachmentList files={u.attachments} />
              <div className="flex flex-wrap gap-2">
                {wf === "draft" && canEdit && (
                  <Button size="sm" variant="outline" onClick={() => apply(u.id, "submit")}>
                    Ajukan
                  </Button>
                )}
                {wf === "diajukan" && canVerify && (
                  <Button size="sm" variant="accent" onClick={() => apply(u.id, "verify")}>
                    <ShieldCheck className="size-3.5" />
                    Verifikasi
                  </Button>
                )}
                {(wf === "diajukan" || wf === "diverifikasi") && isAdmin && (
                  <Button size="sm" variant="accent" onClick={() => apply(u.id, "post")}>
                    <CheckCircle2 className="size-3.5" />
                    Posting
                  </Button>
                )}
                {(wf === "diajukan" || wf === "diverifikasi") && canVerify && (
                  <Button size="sm" variant="outline" onClick={() => apply(u.id, "reject")}>
                    <XCircle className="size-3.5" />
                    Tolak
                  </Button>
                )}
                {wf === "ditolak" && canEdit && (
                  <Button size="sm" variant="outline" onClick={() => apply(u.id, "revise")}>
                    Revisi ke draft
                  </Button>
                )}
                {wf === "posted" && <Badge variant="success">Sudah realisasi</Badge>}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
