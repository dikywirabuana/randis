import { Shield } from "lucide-react";
import { useAccess } from "@/lib/auth/access-context";

export function ReadOnlyBanner() {
  const { canEdit, roleLabel } = useAccess();
  if (canEdit) return null;
  return (
    <p className="rounded-[var(--radius-sm)] border border-border bg-bg-subtle px-3 py-2 text-sm text-fg-muted">
      <Shield className="inline size-3.5 mr-1.5 align-text-bottom" />
      Mode {roleLabel}. Anda hanya dapat melihat data — tidak bisa input, edit, hapus, atau sinkron.
    </p>
  );
}