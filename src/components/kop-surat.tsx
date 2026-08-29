import { BrandLogos } from "@/components/brand-logos";
import { getAnggaranYear } from "@/lib/anggaran-year";
import { APP_NAME, APP_ORG } from "@/types";
import { cn } from "@/lib/utils";

/** Kop resmi — warna tetap (tidak terpengaruh mode malam). */
export function KopSurat({
  title = "Kartu Kendaraan Dinas",
  plat,
  className,
}: {
  title?: string;
  plat?: string;
  className?: string;
}) {
  const year = getAnggaranYear();
  return (
    <header
      className={cn(
        "kop-surat flex flex-wrap items-center gap-3 px-5 py-3.5 text-white",
        className,
      )}
    >
      <div className="shrink-0 rounded-md bg-white px-2 py-1.5">
        <BrandLogos size="md" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#9ee0d4]">
          {APP_ORG}
        </p>
        <h1 className="text-lg font-semibold tracking-tight text-white sm:text-xl">{title}</h1>
        <p className="text-[11px] leading-snug text-white/80">
          {APP_NAME} · TA {year}
        </p>
      </div>
      {plat ? (
        <div className="plat-box ml-auto rounded-md border-2 border-[#111] bg-[#f4eed4] px-4 py-2 text-center">
          <p className="text-[9px] font-semibold tracking-[0.2em] text-[#5b5344]">NO. POLISI</p>
          <p className="font-mono text-xl font-bold tracking-wide text-[#111] sm:text-2xl">{plat}</p>
        </div>
      ) : null}
    </header>
  );
}
