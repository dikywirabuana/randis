export type UsageWorkflow = "draft" | "diajukan" | "diverifikasi" | "posted" | "ditolak";

export const WORKFLOW_LABELS: Record<UsageWorkflow, string> = {
  draft: "Draft",
  diajukan: "Diajukan",
  diverifikasi: "Diverifikasi",
  posted: "Posted",
  ditolak: "Ditolak",
};

export const WORKFLOW_HINTS: Record<UsageWorkflow, string> = {
  draft: "Belum diajukan — belum potong pagu",
  diajukan: "Menunggu verifikator — belum potong pagu",
  diverifikasi: "Siap posting admin — belum potong pagu",
  posted: "Masuk realisasi anggaran",
  ditolak: "Ditolak — tidak potong pagu",
};

export function parseWorkflow(v: unknown): UsageWorkflow {
  const s = String(v ?? "");
  if (s === "draft" || s === "diajukan" || s === "diverifikasi" || s === "posted" || s === "ditolak") {
    return s;
  }
  return "posted";
}

export function isPostedWorkflow(v: unknown): boolean {
  return parseWorkflow(v) === "posted";
}

export type UsageAttachmentKind = "nota" | "spk" | "foto" | "bukti";

export const ATTACHMENT_KIND_LABELS: Record<UsageAttachmentKind, string> = {
  nota: "Nota",
  spk: "SPK",
  foto: "Foto",
  bukti: "Bukti bayar",
};

export type UsageAttachment = {
  id: string;
  kind: UsageAttachmentKind;
  name: string;
  mime: string;
  dataUrl: string;
};

export function nextWorkflow(
  current: UsageWorkflow,
  action: "submit" | "verify" | "post" | "reject" | "revise",
): UsageWorkflow | null {
  if (action === "submit" && (current === "draft" || current === "ditolak")) return "diajukan";
  if (action === "verify" && current === "diajukan") return "diverifikasi";
  if (action === "post" && (current === "diverifikasi" || current === "diajukan")) return "posted";
  if (action === "reject" && (current === "diajukan" || current === "diverifikasi")) return "ditolak";
  if (action === "revise" && current === "ditolak") return "draft";
  return null;
}
