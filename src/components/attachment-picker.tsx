import { useRef } from "react";
import { FileText, ImageIcon, Paperclip, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { canAddAttachment, fileToAttachment } from "@/lib/attachments";
import {
  ATTACHMENT_KIND_LABELS,
  type UsageAttachment,
  type UsageAttachmentKind,
} from "@/lib/workflow";
import { useState } from "react";

export function AttachmentPicker({
  files,
  onChange,
  disabled,
}: {
  files: UsageAttachment[];
  onChange: (next: UsageAttachment[]) => void;
  disabled?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [kind, setKind] = useState<UsageAttachmentKind>("nota");

  async function onPick(list: FileList | null) {
    if (!list?.length) return;
    if (!canAddAttachment(files)) {
      toast.error("Maksimal 3 lampiran per transaksi");
      return;
    }
    try {
      const att = await fileToAttachment(list[0], kind);
      onChange([...files, att]);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Gagal unggah");
    }
    if (inputRef.current) inputRef.current.value = "";
  }

  return (
    <div className="space-y-2">
      <Label>Lampiran nota / SPK / foto</Label>
      <div className="flex flex-wrap gap-2">
        <Select value={kind} onValueChange={(v) => setKind(v as UsageAttachmentKind)} disabled={disabled}>
          <SelectTrigger className="w-36">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {(Object.keys(ATTACHMENT_KIND_LABELS) as UsageAttachmentKind[]).map((k) => (
              <SelectItem key={k} value={k}>
                {ATTACHMENT_KIND_LABELS[k]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          type="button"
          variant="outline"
          disabled={disabled || !canAddAttachment(files)}
          onClick={() => inputRef.current?.click()}
        >
          <Paperclip className="size-4" />
          Unggah
        </Button>
        <input
          ref={inputRef}
          type="file"
          accept="image/*,application/pdf"
          className="sr-only"
          onChange={(e) => void onPick(e.target.files)}
        />
      </div>
      {files.length > 0 && (
        <ul className="space-y-1.5">
          {files.map((f) => (
            <li
              key={f.id}
              className="flex items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-border bg-bg-subtle px-2.5 py-1.5 text-sm"
            >
              <span className="inline-flex min-w-0 items-center gap-1.5 truncate">
                {f.mime.startsWith("image/") ? (
                  <ImageIcon className="size-3.5 shrink-0 text-fg-muted" />
                ) : (
                  <FileText className="size-3.5 shrink-0 text-fg-muted" />
                )}
                <span className="text-fg-muted">{ATTACHMENT_KIND_LABELS[f.kind]}</span>
                <span className="truncate">{f.name}</span>
              </span>
              {!disabled && (
                <button
                  type="button"
                  className="text-danger"
                  onClick={() => onChange(files.filter((x) => x.id !== f.id))}
                >
                  <Trash2 className="size-3.5" />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function AttachmentList({ files }: { files?: UsageAttachment[] }) {
  if (!files?.length) return null;
  return (
    <div className="flex flex-wrap gap-2">
      {files.map((f) =>
        f.mime.startsWith("image/") ? (
          <a key={f.id} href={f.dataUrl} target="_blank" rel="noreferrer" className="block">
            <img
              src={f.dataUrl}
              alt={f.name}
              className="h-16 w-16 rounded-[var(--radius-sm)] border border-border object-cover"
            />
          </a>
        ) : (
          <a
            key={f.id}
            href={f.dataUrl}
            download={f.name}
            className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] border border-border px-2 py-1 text-xs"
          >
            <FileText className="size-3.5" />
            {ATTACHMENT_KIND_LABELS[f.kind]}
          </a>
        ),
      )}
    </div>
  );
}
