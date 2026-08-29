import { useState } from "react";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import { UsageLedger } from "@/components/usage-ledger";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAccess } from "@/lib/auth/access-context";
import { useFleetStore } from "@/lib/store";
import { logAudit } from "@/lib/server/audit.fns";

const VERIFY_PASSWORD = "dishub2026";

export function HapusPengisianAdmin() {
  const { canDelete, canEdit } = useAccess();
  const usages = useFleetStore((s) => s.usages);
  const clearAllUsages = useFleetStore((s) => s.clearAllUsages);
  const [pwd, setPwd] = useState("");
  const [busy, setBusy] = useState(false);

  if (!canEdit && !canDelete) return null;

  function hapusSemua() {
    if (pwd !== VERIFY_PASSWORD) {
      toast.error("Kata sandi verifikasi salah");
      return;
    }
    if (
      !confirm(
        `Hapus SEMUA ${usages.length} pengisian (BBM, servis, pajak) dan redistribusi? Tidak bisa dibatalkan.`,
      )
    ) {
      return;
    }
    setBusy(true);
    clearAllUsages();
    void logAudit({
      data: { action: "CLEAR_ALL_USAGES", entityType: "usage", entityId: "all" },
    }).catch(() => null);
    setPwd("");
    setBusy(false);
    toast.success("Semua pengisian dihapus");
  }

  return (
    <div className="space-y-4">
      <UsageLedger
        scope="all"
        title="Revisi atau hapus catatan BBM & pemeliharaan"
        description="Koreksi liter, harga, spare part, atau biaya yang salah. Perubahan memotong pagu sesuai komponen dan tetap tersimpan."
        allowDelete={canDelete}
      />
      {canDelete && (
        <Card id="hapus-pengisian" className="border-danger/25">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Hapus semua pengisian</CardTitle>
            <CardDescription>
              Menghapus seluruh riwayat input (termasuk daftar BBM resmi). Master kendaraan tetap.
              Wajib kata sandi admin.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
              <div className="min-w-0 flex-1 space-y-1">
                <Label htmlFor="verify-pwd">Kata sandi verifikasi</Label>
                <Input
                  id="verify-pwd"
                  type="password"
                  autoComplete="off"
                  value={pwd}
                  onChange={(e) => setPwd(e.target.value)}
                  placeholder="Masukkan kata sandi"
                />
              </div>
              <Button
                variant="outline"
                disabled={busy || !pwd}
                onClick={hapusSemua}
                className="shrink-0 text-danger hover:text-danger"
              >
                <Trash2 className="size-4" />
                Hapus semua
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
