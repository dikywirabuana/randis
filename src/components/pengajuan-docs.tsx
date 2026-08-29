import type { ReactNode } from "react";
import { KopSurat } from "@/components/kop-surat";
import { SparePartTable } from "@/components/spare-parts-picker";
import { ATTACHMENT_KIND_LABELS } from "@/lib/workflow";
import { formatDate, formatDateShort, formatNumber, formatRp } from "@/lib/format";
import {
  groupPengajuanByUnit,
  kodeRekeningPengajuan,
  kotaSuratTanggal,
  lampiranCount,
  pengajuanTotal,
  terbilangRp,
  type PengajuanLine,
} from "@/lib/pengajuan";
import { SERVICE_KIND_LABELS } from "@/lib/service";
import { APP_COPYRIGHT, APP_ORG, CATEGORY_LABELS, type FinanceBatch } from "@/types";
import { cn } from "@/lib/utils";

function MetaRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid grid-cols-[6.5rem_1fr] gap-x-2 text-[13px] leading-snug sm:grid-cols-[7.5rem_1fr]">
      <span className="text-[#5b6b60]">{label}</span>
      <span>
        <span className="text-[#5b6b60]">: </span>
        {value}
      </span>
    </div>
  );
}

export function SuratPengajuanSheet({
  batch,
  lines,
}: {
  batch: FinanceBatch;
  lines: PengajuanLine[];
}) {
  const units = groupPengajuanByUnit(lines);
  const total = pengajuanTotal(lines);
  const rek = kodeRekeningPengajuan(units);
  const nLampiran = lampiranCount(lines);
  const lampiranLabel =
    nLampiran > 0
      ? `${nLampiran} berkas digital + rincian bukti perbaikan`
      : "1 berkas rincian bukti perbaikan";

  return (
    <article className="print-sheet overflow-hidden rounded-[var(--radius-lg)] border border-border bg-white text-[#102017] shadow-sm print:rounded-none print:border-0 print:shadow-none">
      <KopSurat title="Surat Pengajuan ke Bagian Keuangan" />
      <div className="space-y-4 px-5 py-5 sm:px-7">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-0.5">
            <MetaRow label="Nomor" value={batch.nomor} />
            <MetaRow label="Sifat" value="Biasa" />
            <MetaRow label="Lampiran" value={lampiranLabel} />
            <MetaRow label="Perihal" value={batch.perihal || "Pengajuan pembayaran"} />
          </div>
          <p className="text-right text-[13px] text-[#3d4a42]">{kotaSuratTanggal(batch.tanggal)}</p>
        </div>

        <div className="text-[13px] leading-relaxed">
          <p>Yth. Kasubag Umum dan Keuangan</p>
          <p>{APP_ORG}</p>
          <p>di Tempat</p>
        </div>

        <div className="space-y-2 text-[13px] leading-relaxed">
          <p>Dengan hormat,</p>
          <p>
            Bersama ini kami ajukan pembayaran atas pekerjaan pemeliharaan dan/atau pengisian BBM
            kendaraan dinas, dengan daftar unit yang diajukan sebagai berikut:
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-[12px]">
            <thead>
              <tr className="border-y border-[#c5d4c8] bg-[#f3f5f7] text-left text-[10px] uppercase tracking-wide text-[#5b6b60]">
                <th className="px-2 py-2 font-medium">No</th>
                <th className="px-2 py-2 font-medium">No. Polisi</th>
                <th className="px-2 py-2 font-medium">Unit</th>
                <th className="px-2 py-2 font-medium">Pemegang</th>
                <th className="px-2 py-2 font-medium">Jenis pekerjaan</th>
                <th className="px-2 py-2 text-right font-medium">Nota</th>
                <th className="px-2 py-2 text-right font-medium">Nilai</th>
              </tr>
            </thead>
            <tbody>
              {units.map((u, i) => (
                <tr key={u.vehicleId} className="border-b border-[#e2e8e4] align-top">
                  <td className="px-2 py-1.5 tabular">{i + 1}</td>
                  <td className="px-2 py-1.5 font-mono font-semibold">{u.plat}</td>
                  <td className="px-2 py-1.5">
                    <span className="font-medium">
                      {u.merk} {u.jenis}
                    </span>
                    {u.kategori ? (
                      <span className="mt-0.5 block text-[10px] text-[#5b6b60]">
                        {CATEGORY_LABELS[u.kategori]}
                      </span>
                    ) : null}
                  </td>
                  <td className="px-2 py-1.5">{u.pemegang || "—"}</td>
                  <td className="px-2 py-1.5">{u.pekerjaan}</td>
                  <td className="px-2 py-1.5 text-right tabular">{u.nota}</td>
                  <td className="px-2 py-1.5 text-right tabular font-medium">{formatRp(u.nilai)}</td>
                </tr>
              ))}
              {units.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-2 py-6 text-center text-[#5b6b60]">
                    Belum ada unit pada pengajuan ini.
                  </td>
                </tr>
              )}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-[#12363a] text-[13px]">
                <td colSpan={5} className="px-2 py-2 font-semibold">
                  Jumlah {units.length} unit · {lines.length} nota
                </td>
                <td className="px-2 py-2 text-right tabular">{lines.length}</td>
                <td className="px-2 py-2 text-right font-semibold tabular">{formatRp(total)}</td>
              </tr>
            </tfoot>
          </table>
        </div>

        <div className="rounded-[var(--radius-md)] border border-[#c5d4c8] bg-[#f7faf8] px-4 py-3 text-[13px]">
          <p>
            <span className="text-[#5b6b60]">Kode rekening · </span>
            <span className="font-medium">{rek}</span>
          </p>
          <p className="mt-1">
            <span className="text-[#5b6b60]">Nilai pengajuan · </span>
            <span className="font-semibold tabular">{formatRp(total)}</span>
          </p>
          <p className="mt-1 italic">Terbilang: {terbilangRp(total)}</p>
        </div>

        {batch.keterangan ? (
          <p className="text-[13px]">
            <span className="text-[#5b6b60]">Keterangan: </span>
            {batch.keterangan}
          </p>
        ) : null}

        <p className="text-[13px] leading-relaxed">
          Bukti perbaikan, rincian suku cadang / liter BBM, nota bengkel, dan lampiran tertera pada
          halaman berikutnya. Demikian pengajuan ini kami sampaikan. Atas perhatian dan kerja samanya
          diucapkan terima kasih.
        </p>

        <div className="grid grid-cols-2 gap-6 pt-4 text-center text-[12px] sm:grid-cols-3">
          <div>
            <p className="text-[#5b6b60]">Pemohon</p>
            <p className="font-medium">Pengurus Armada</p>
            <div className="h-16" />
            <p className="border-t border-dashed border-[#9aafa2] pt-1 font-medium">
              {batch.diajukanOleh || "(nama jelas)"}
            </p>
          </div>
          <div className="hidden sm:block print:block">
            <p className="text-[#5b6b60]">Mengetahui</p>
            <p className="font-medium">Kasubag Umum & Keuangan</p>
            <div className="h-16" />
            <p className="border-t border-dashed border-[#9aafa2] pt-1">(................................)</p>
          </div>
          <div>
            <p className="text-[#5b6b60]">Menyetujui</p>
            <p className="font-medium">Kepala Dinas Perhubungan</p>
            <div className="h-16" />
            <p className="border-t border-dashed border-[#9aafa2] pt-1">(................................)</p>
          </div>
        </div>

        <p className="text-[10px] text-[#6b7a70]">
          Halaman 1 dari 2 · Surat pengajuan · {batch.nomor} · {APP_COPYRIGHT}
        </p>
      </div>
    </article>
  );
}

function LampiranSlots({ line }: { line: PengajuanLine }) {
  const files = line.usage.attachments ?? [];
  if (files.length === 0) {
    return (
      <div className="grid grid-cols-3 gap-2">
        {(["Nota bengkel", "SPK / kuitansi", "Foto kendaraan"] as const).map((label) => (
          <div
            key={label}
            className="flex h-28 flex-col items-center justify-center rounded-[var(--radius-sm)] border border-dashed border-[#9aafa2] bg-[#f7faf8] text-center text-[10px] text-[#5b6b60]"
          >
            <span className="font-medium text-[#3d4a42]">{label}</span>
            <span>Lampirkan di sini</span>
          </div>
        ))}
      </div>
    );
  }
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
      {files.map((f) =>
        f.mime.startsWith("image/") ? (
          <figure key={f.id} className="overflow-hidden rounded-[var(--radius-sm)] border border-[#c5d4c8]">
            <img src={f.dataUrl} alt={f.name} className="h-36 w-full object-cover" />
            <figcaption className="px-2 py-1 text-[10px] text-[#5b6b60]">
              {ATTACHMENT_KIND_LABELS[f.kind]} · {f.name}
            </figcaption>
          </figure>
        ) : (
          <a
            key={f.id}
            href={f.dataUrl}
            download={f.name}
            className="flex h-28 items-center justify-center rounded-[var(--radius-sm)] border border-[#c5d4c8] bg-[#f7faf8] px-2 text-center text-[11px]"
          >
            {ATTACHMENT_KIND_LABELS[f.kind]} · {f.name}
          </a>
        ),
      )}
    </div>
  );
}

export function BuktiPerbaikanSheet({
  batch,
  lines,
}: {
  batch: FinanceBatch;
  lines: PengajuanLine[];
}) {
  const units = groupPengajuanByUnit(lines);
  const total = pengajuanTotal(lines);

  return (
    <article className="print-sheet overflow-hidden rounded-[var(--radius-lg)] border border-border bg-white text-[#102017] shadow-sm print:rounded-none print:border-0 print:shadow-none">
      <KopSurat title="Bukti Perbaikan & Lampiran Nota" />
      <div className="space-y-5 px-5 py-5 sm:px-7">
        <div className="flex flex-wrap items-end justify-between gap-2 text-[13px]">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#0d6e4f]">
              Lampiran surat pengajuan
            </p>
            <p className="font-semibold">{batch.nomor}</p>
            <p className="text-[#5b6b60]">{batch.perihal}</p>
          </div>
          <p className="text-right text-[#3d4a42]">
            {units.length} unit · {lines.length} nota · {formatRp(total)}
          </p>
        </div>

        {units.map((unit) => (
          <section
            key={unit.vehicleId}
            className="bukti-card break-inside-avoid space-y-3 rounded-[var(--radius-md)] border border-[#c5d4c8] p-4"
          >
            <header className="flex flex-wrap items-center gap-3 border-b border-[#e2e8e4] pb-3">
              <div className="plat-box rounded-md border-2 border-[#111] bg-[#f4eed4] px-3 py-1.5 text-center">
                <p className="text-[8px] font-semibold tracking-[0.18em] text-[#5b5344]">NO. POLISI</p>
                <p className="font-mono text-lg font-bold tracking-wide">{unit.plat}</p>
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-semibold">
                  {unit.merk} {unit.jenis}
                </p>
                <p className="text-[12px] text-[#5b6b60]">
                  {unit.pemegang || "—"}
                  {unit.kategori ? ` · ${CATEGORY_LABELS[unit.kategori]}` : ""}
                </p>
              </div>
              <p className="text-right text-[13px] font-semibold tabular">{formatRp(unit.nilai)}</p>
            </header>

            {unit.lines.map((line) => {
              const u = line.usage;
              return (
                <div key={u.id} className="space-y-2 border-t border-dashed border-[#d7e2da] pt-3">
                  <div className="flex flex-wrap items-start justify-between gap-2 text-[12px]">
                    <div>
                      <p className="font-medium">
                        {SERVICE_KIND_LABELS[line.kind]} · {u.jenisServis || "—"}
                      </p>
                      <p className="text-[#5b6b60]">
                        {formatDateShort(u.tanggal)}
                        {u.nomorNota ? ` · Nota ${u.nomorNota}` : ""}
                        {u.bengkel ? ` · ${u.bengkel}` : ""}
                        {u.kilometer ? ` · ${formatNumber(u.kilometer)} km` : ""}
                      </p>
                    </div>
                    <p className="font-semibold tabular">{formatRp(u.biaya)}</p>
                  </div>

                  {line.komponen === "bbm" ? (
                    <p className="rounded-[var(--radius-sm)] bg-[#e6f3ee] px-3 py-2 text-[12px]">
                      BBM {u.literBbm ? `${formatNumber(u.literBbm)} liter` : "—"}
                      {u.literBbm && u.biaya
                        ? ` × ${formatRp(Math.round(u.biaya / u.literBbm))} / liter`
                        : ""}
                      {u.keterangan ? ` · ${u.keterangan}` : ""}
                    </p>
                  ) : line.spare.length > 0 ? (
                    <SparePartTable lines={line.spare} notaTotal={u.biaya} />
                  ) : (
                    <p className="text-[12px] text-[#5b6b60]">
                      {u.keterangan || "Tidak ada rincian suku cadang pada nota ini."}
                    </p>
                  )}

                  {u.keterangan && line.spare.length > 0 ? (
                    <p className="text-[12px] text-[#5b6b60]">Catatan: {u.keterangan}</p>
                  ) : null}

                  <LampiranSlots line={line} />
                </div>
              );
            })}
          </section>
        ))}

        {units.length === 0 && (
          <p className="py-8 text-center text-sm text-[#5b6b60]">Belum ada bukti pada pengajuan ini.</p>
        )}

        <p className="text-[10px] text-[#6b7a70]">
          Halaman 2 · Bukti perbaikan · {batch.nomor} · dicetak {formatDate(new Date().toISOString())}{" "}
          · {APP_COPYRIGHT}
        </p>
      </div>
    </article>
  );
}

export function PengajuanToolbar({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("no-print flex flex-wrap items-center gap-2", className)}>{children}</div>;
}
