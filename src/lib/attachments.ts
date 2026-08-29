import type { UsageAttachment, UsageAttachmentKind } from "@/lib/workflow";

const MAX_FILES = 3;
const MAX_EDGE = 960;

function uid() {
  return `att-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export async function fileToAttachment(
  file: File,
  kind: UsageAttachmentKind,
): Promise<UsageAttachment> {
  const mime = file.type || "application/octet-stream";
  if (mime.startsWith("image/")) {
    const dataUrl = await compressImage(file);
    return { id: uid(), kind, name: file.name, mime: "image/jpeg", dataUrl };
  }
  if (mime === "application/pdf" && file.size <= 400_000) {
    const dataUrl = await readAsDataUrl(file);
    return { id: uid(), kind, name: file.name, mime, dataUrl };
  }
  if (mime === "application/pdf") {
    throw new Error("PDF maksimal 400 KB. Kompres dulu atau unggah foto nota.");
  }
  throw new Error("Hanya foto (JPG/PNG) atau PDF kecil");
}

export function canAddAttachment(current: UsageAttachment[]): boolean {
  return current.length < MAX_FILES;
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result ?? ""));
    r.onerror = () => reject(new Error("Gagal membaca berkas"));
    r.readAsDataURL(file);
  });
}

function compressImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const scale = Math.min(1, MAX_EDGE / Math.max(img.width, img.height));
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        URL.revokeObjectURL(url);
        reject(new Error("Canvas tidak tersedia"));
        return;
      }
      ctx.drawImage(img, 0, 0, w, h);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.72));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Gambar tidak terbaca"));
    };
    img.src = url;
  });
}
