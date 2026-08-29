import { o as __toESM } from "../_runtime.mjs";
import { o as formatRp, r as formatDate } from "./format-DavcFLih.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, r as CardDescription, t as Card } from "./card-DSiLD0ZS.mjs";
import { t as Button } from "./button-BS8uwIzA.mjs";
import { i as CATEGORY_LABELS, o as STATUS_LABELS, t as APP_NAME } from "./types-ow_GVsyo.mjs";
import { n as getAnggaranYear } from "./anggaran-year-C0JSAL8a.mjs";
import { E as officialRekening, M as useFleetStore, N as useVehiclesWithStats, _ as getServiceKind, f as computeDashboard, s as SERVICE_KIND_LABELS } from "./store-CuUFAphE.mjs";
import { G as CloudUpload, J as ClipboardCheck, L as HardDriveDownload, V as FileSpreadsheet, W as Download, Z as CircleDollarSign, c as TriangleAlert, l as TrendingUp, nt as Car, o as Upload, r as Wallet, v as RotateCcw, x as Printer } from "../_libs/lucide-react.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as MonthlyBarChart } from "./lazy-Qb6NHwFd.mjs";
import { t as StatCard } from "./stat-card-Dax3Pf-L.mjs";
import { t as HapusPengisianAdmin } from "./hapus-pengisian-U0cJ1Kg7.mjs";
import { a as buildBackup, c as readLastBackup, l as rememberLastBackup, n as DriveBackupCard, o as downloadBackupFile, s as readBackupFromFile, u as shareOrDownloadBackup } from "./drive-sync-BYEQ9PoU.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/rekap-BVfpdbyW.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/** Dynamic import — xlsx (~100KB gzip) only loaded when user exports */
async function loadXlsx() {
	return import("../_libs/xlsx.mjs").then((n) => n.t);
}
async function exportVehiclesExcel(vehicles, filename) {
	const XLSX = await loadXlsx();
	const year = getAnggaranYear();
	const name = filename ?? `rekap-kendaraan-dishub-banten-${year}.xlsx`;
	const rows = vehicles.map((v, i) => ({
		No: i + 1,
		"Plat Nomor": v.plat,
		Merk: v.merk,
		Jenis: v.jenis,
		Tahun: v.tahun,
		Pemegang: v.pemegang || "-",
		Kategori: CATEGORY_LABELS[v.kategori],
		"Kode Rekening": v.kodeRekening,
		"Sub Kegiatan": v.kodeSubKegiatan,
		"Pagu BBM": v.paguBbm,
		"Pagu PKB": v.paguPkb,
		"Pagu Pemeliharaan": v.paguPemeliharaan,
		"Pagu Total": v.anggaran,
		"Terpakai BBM": v.terpakaiBbm,
		"Terpakai PKB": v.terpakaiPkb,
		"Terpakai Pemeliharaan": v.terpakaiPemeliharaan,
		Terpakai: v.terpakai,
		"Sisa BBM": v.sisaBbm,
		"Sisa PKB": v.sisaPkb,
		"Sisa Pemeliharaan": v.sisaPemeliharaan,
		Sisa: v.sisa,
		Kelebihan: v.kelebihan,
		"Progress (%)": v.progress,
		Status: STATUS_LABELS[v.status],
		"Jml Riwayat": v.usageCount,
		"Servis Terakhir": v.lastServiceJenis || "-",
		"Tgl Terakhir": v.lastServiceDate || "-"
	}));
	const ws = XLSX.utils.json_to_sheet(rows);
	const wb = XLSX.utils.book_new();
	XLSX.utils.book_append_sheet(wb, ws, "Kendaraan");
	XLSX.writeFile(wb, name);
}
async function exportUsagesExcel(vehicles, usages, filename) {
	const XLSX = await loadXlsx();
	const year = getAnggaranYear();
	const name = filename ?? `riwayat-servis-perbaikan-dishub-banten-${year}.xlsx`;
	const map = new Map(vehicles.map((v) => [v.id, v]));
	const rows = usages.map((u, i) => {
		const v = map.get(u.vehicleId);
		const kind = getServiceKind(u);
		return {
			No: i + 1,
			Tanggal: u.tanggal,
			"Plat Nomor": v?.plat ?? "-",
			Merk: v ? `${v.merk} ${v.jenis}` : "-",
			Kategori: SERVICE_KIND_LABELS[kind],
			"Jenis Pekerjaan": u.jenisServis,
			Bengkel: u.bengkel || "-",
			Kilometer: u.kilometer ?? "-",
			"Spare Part": (u.spareParts ?? []).join(", ") || "-",
			"No. Nota": u.nomorNota,
			Biaya: u.biaya,
			Liter: u.literBbm ?? "-",
			Keterangan: u.keterangan || "-"
		};
	});
	const ws = XLSX.utils.json_to_sheet(rows);
	const wb = XLSX.utils.book_new();
	XLSX.utils.book_append_sheet(wb, ws, "Riwayat");
	XLSX.writeFile(wb, name);
}
async function exportFleetWorkbook(vehicles, usages) {
	const XLSX = await loadXlsx();
	const year = getAnggaranYear();
	const wb = XLSX.utils.book_new();
	const map = new Map(vehicles.map((v) => [v.id, v]));
	XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet([
		{
			Metrik: "Jumlah kendaraan",
			Nilai: vehicles.length
		},
		{
			Metrik: "Total pagu",
			Nilai: vehicles.reduce((s, v) => s + v.anggaran, 0)
		},
		{
			Metrik: "Total terpakai",
			Nilai: vehicles.reduce((s, v) => s + v.terpakai, 0)
		},
		{
			Metrik: "Over budget",
			Nilai: vehicles.filter((v) => v.status === "over").length
		}
	]), "01_RINGKASAN");
	XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(vehicles.map((v, i) => ({
		No: i + 1,
		Plat: v.plat,
		Merk: v.merk,
		Pagu: v.anggaran,
		Terpakai: v.terpakai,
		Sisa: v.sisa,
		Status: STATUS_LABELS[v.status],
		KM: v.lastOdometer ?? ""
	}))), "02_DAFTAR_KENDARAAN");
	XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(usages.map((u, i) => ({
		No: i + 1,
		Tanggal: u.tanggal,
		Plat: map.get(u.vehicleId)?.plat ?? "",
		Jenis: u.jenisServis,
		Nota: u.nomorNota,
		Biaya: u.biaya,
		Workflow: u.workflow || "posted"
	}))), "03_PEMAKAIAN");
	XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(usages.filter((u) => getServiceKind(u) === "bbm").map((u) => ({
		Tanggal: u.tanggal,
		Plat: map.get(u.vehicleId)?.plat ?? "",
		Liter: u.literBbm ?? "",
		Biaya: u.biaya
	}))), "04_BBM");
	XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(vehicles.map((v) => ({
		Plat: v.plat,
		Pajak: v.pajakJatuhTempo,
		STNK: v.stnkJatuhTempo,
		StatusPajak: v.pajakStatus,
		StatusSTNK: v.stnkStatus
	}))), "05_PAJAK_STNK");
	XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(vehicles.filter((v) => v.status === "over").map((v) => ({
		Plat: v.plat,
		Kelebihan: v.kelebihan
	}))), "07_OVER_BUDGET");
	XLSX.writeFile(wb, `laporan-lengkap-dishub-banten-${year}.xlsx`);
}
function printReport(title, bodyHtml) {
	const w = window.open("", "_blank", "noopener,noreferrer,width=900,height=700");
	if (!w) return;
	w.document.write(`<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <title>${title}</title>
  <style>
    body { font-family: "Segoe UI", system-ui, sans-serif; color: #0f1419; padding: 24px; }
    h1 { font-size: 16px; margin: 0 0 4px; }
    .sub { color: #5c6570; font-size: 12px; margin-bottom: 20px; }
    table { width: 100%; border-collapse: collapse; font-size: 11px; }
    th, td { border: 1px solid #c8ced6; padding: 6px 8px; text-align: left; }
    th { background: #eef0f3; font-weight: 600; }
    .right { text-align: right; }
    .stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 20px; }
    .stat { border: 1px solid #c8ced6; border-radius: 8px; padding: 12px; }
    .stat .label { font-size: 11px; color: #5c6570; }
    .stat .value { font-size: 16px; font-weight: 600; margin-top: 4px; }
    .logos { display: flex; gap: 12px; align-items: center; margin-bottom: 12px; }
    .logos img { height: 48px; }
    @media print { body { padding: 0; } }
  </style>
</head>
<body>
  <div class="logos">
    <img src="/logos/logo-banten.png" alt="Banten" />
    <img src="/logos/logo-kemenhub.png" alt="Kemenhub" />
  </div>
  <h1>${title}</h1>
  <div class="sub">Dinas Perhubungan Provinsi Banten · Dicetak ${formatDate((/* @__PURE__ */ new Date()).toISOString())}</div>
  ${bodyHtml}
  <script>window.onload = () => { window.print(); }<\/script>
</body>
</html>`);
	w.document.close();
}
function buildRekapPrintHtml(stats, vehicles) {
	const rows = vehicles.map((v, i) => `<tr>
          <td>${i + 1}</td>
          <td>${v.plat}</td>
          <td>${v.merk} ${v.jenis}</td>
          <td>${v.tahun}</td>
          <td class="right">${formatRp(v.anggaran)}</td>
          <td class="right">${formatRp(v.terpakai)}</td>
          <td class="right">${formatRp(v.sisa)}</td>
          <td>${v.usageCount}</td>
          <td>${STATUS_LABELS[v.status]}</td>
        </tr>`).join("");
	return `
    <div class="stats">
      <div class="stat"><div class="label">Total Kendaraan</div><div class="value">${stats.totalKendaraan} unit</div></div>
      <div class="stat"><div class="label">Total Anggaran</div><div class="value">${formatRp(stats.totalAnggaran)}</div></div>
      <div class="stat"><div class="label">Terpakai</div><div class="value">${formatRp(stats.totalTerpakai)}</div></div>
      <div class="stat"><div class="label">Sisa / Progress</div><div class="value">${formatRp(stats.totalSisa)} · ${stats.progress}%</div></div>
    </div>
    <table>
      <thead>
        <tr>
          <th>No</th><th>Plat</th><th>Merk/Jenis</th><th>Tahun</th>
          <th>Anggaran</th><th>Terpakai</th><th>Sisa</th><th>Riwayat</th><th>Status</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  `;
}
function RekapPage() {
	const vehicles = useVehiclesWithStats();
	const usages = useFleetStore((s) => s.usages);
	const rawVehicles = useFleetStore((s) => s.vehicles);
	const totalAnggaran = useFleetStore((s) => s.totalAnggaran);
	const groupAnggaran = useFleetStore((s) => s.groupAnggaran);
	const unitAnggaran = useFleetStore((s) => s.unitAnggaran);
	const subsidies = useFleetStore((s) => s.subsidies);
	const restoreFromBackup = useFleetStore((s) => s.restoreFromBackup);
	const stats = computeDashboard(rawVehicles, usages, totalAnggaran, groupAnggaran);
	const fileRef = (0, import_react.useRef)(null);
	const [busy, setBusy] = (0, import_react.useState)(null);
	const [lastBackup, setLastBackup] = (0, import_react.useState)(() => readLastBackup());
	const monthData = stats.byMonth.length > 0 ? stats.byMonth : [...Array.from({ length: 4 }, (_, i) => ({
		key: `${getAnggaranYear()}-${String(i + 1).padStart(2, "0")}`,
		label: [
			"Jan",
			"Feb",
			"Mar",
			"Apr"
		][i],
		total: 0
	}))];
	function currentBackup() {
		return buildBackup({
			vehicles: rawVehicles,
			usages,
			totalAnggaran,
			groupAnggaran,
			unitAnggaran,
			subsidies
		});
	}
	async function handleSaveToDrive() {
		setBusy("drive");
		try {
			const backup = currentBackup();
			const result = await shareOrDownloadBackup(backup);
			rememberLastBackup({
				at: (/* @__PURE__ */ new Date()).toISOString(),
				filename: result.filename,
				method: result.method,
				vehicleCount: backup.vehicles.length,
				usageCount: backup.usages.length
			});
			setLastBackup(readLastBackup());
			toast.success(result.method === "share" ? "Pilih Google Drive di menu berbagi" : "File cadangan diunduh");
		} catch (e) {
			if (e instanceof DOMException && e.name === "AbortError") toast.message("Berbagi dibatalkan");
			else toast.error(e instanceof Error ? e.message : "Gagal menyimpan cadangan");
		} finally {
			setBusy(null);
		}
	}
	function handleDownloadBackup() {
		setBusy("download");
		try {
			const backup = currentBackup();
			const name = downloadBackupFile(backup);
			rememberLastBackup({
				at: (/* @__PURE__ */ new Date()).toISOString(),
				filename: name,
				method: "download",
				vehicleCount: backup.vehicles.length,
				usageCount: backup.usages.length
			});
			setLastBackup(readLastBackup());
			toast.success("Cadangan diunduh", { description: name });
		} catch (e) {
			toast.error(e instanceof Error ? e.message : "Gagal mengunduh");
		} finally {
			setBusy(null);
		}
	}
	async function handleRestoreFile(file) {
		if (!file) return;
		setBusy("restore");
		try {
			const backup = await readBackupFromFile(file);
			if (!window.confirm(`Pulihkan cadangan?\n\n• ${backup.vehicles.length} kendaraan\n• ${backup.usages.length} riwayat\n• Diekspor: ${new Date(backup.exportedAt).toLocaleString("id-ID")}\n\nData di perangkat ini akan diganti dengan isi cadangan.`)) {
				setBusy(null);
				return;
			}
			restoreFromBackup({
				vehicles: backup.vehicles,
				usages: backup.usages,
				totalAnggaran: backup.totalAnggaran,
				groupAnggaran: backup.groupAnggaran,
				unitAnggaran: backup.unitAnggaran,
				subsidies: backup.subsidies
			});
			toast.success("Data dipulihkan dari cadangan", { description: `${backup.vehicles.length} kendaraan · ${backup.usages.length} riwayat` });
		} catch (e) {
			toast.error(e instanceof Error ? e.message : "Gagal memulihkan");
		} finally {
			setBusy(null);
			if (fileRef.current) fileRef.current.value = "";
		}
	}
	async function handleExcelFull() {
		setBusy("excel");
		try {
			await exportFleetWorkbook(vehicles, usages);
			toast.success("Workbook lengkap diunduh");
		} catch (e) {
			toast.error(e instanceof Error ? e.message : "Gagal export");
		} finally {
			setBusy(null);
		}
	}
	async function handleExcelVehicles() {
		setBusy("excel");
		try {
			await exportVehiclesExcel(vehicles);
			toast.success("Excel kendaraan diunduh");
		} catch (e) {
			toast.error(e instanceof Error ? e.message : "Gagal export Excel");
		} finally {
			setBusy(null);
		}
	}
	async function handleExcelUsages() {
		setBusy("excel");
		try {
			await exportUsagesExcel(vehicles, usages);
			toast.success("Excel riwayat pemakaian diunduh");
		} catch (e) {
			toast.error(e instanceof Error ? e.message : "Gagal export Excel");
		} finally {
			setBusy(null);
		}
	}
	function handlePrint() {
		printReport(APP_NAME, buildRekapPrintHtml(stats, vehicles));
	}
	function handlePdf() {
		printReport(`${APP_NAME} (PDF)`, buildRekapPrintHtml(stats, vehicles));
		toast.message("Gunakan dialog cetak → Simpan sebagai PDF");
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-6xl space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-medium uppercase tracking-wider text-accent",
						children: "Laporan"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "mt-1 text-2xl font-semibold tracking-tight",
						children: "Rekap & Export"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-fg-muted",
						children: "Ringkasan agregat, grafik bulanan, unduhan laporan, dan cadangan Google Drive"
					})
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-2 no-print",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							variant: "outline",
							size: "sm",
							disabled: busy === "excel",
							onClick: () => void handleExcelFull(),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileSpreadsheet, { className: "size-4" }), "Excel lengkap"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							variant: "outline",
							size: "sm",
							disabled: busy === "excel",
							onClick: () => void handleExcelVehicles(),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileSpreadsheet, { className: "size-4" }), "Export Excel"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							variant: "outline",
							size: "sm",
							disabled: busy === "excel",
							onClick: () => void handleExcelUsages(),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "size-4" }), "Excel Pemakaian"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							size: "sm",
							onClick: handlePdf,
							children: "Export PDF"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							variant: "accent",
							size: "sm",
							onClick: handlePrint,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Printer, { className: "size-4" }), "Print"]
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DriveBackupCard, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HapusPengisianAdmin, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "no-print",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
					className: "pb-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
						className: "text-base",
						children: "Cadangan file (manual)"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: "Cadangan cadangan lewat unduhan .json bila belum menghubungkan akun Drive." })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid gap-2 sm:grid-cols-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									variant: "outline",
									className: "h-11 justify-start sm:justify-center",
									disabled: busy !== null,
									onClick: () => void handleSaveToDrive(),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CloudUpload, { className: "size-4" }), busy === "drive" ? "Menyiapkan…" : "Bagikan / unduh"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									variant: "outline",
									className: "h-11 justify-start sm:justify-center",
									disabled: busy !== null,
									onClick: handleDownloadBackup,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HardDriveDownload, { className: "size-4" }), "Unduh file cadangan"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									variant: "outline",
									className: "h-11 justify-start sm:justify-center",
									disabled: busy !== null,
									onClick: () => fileRef.current?.click(),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, { className: "size-4" }), busy === "restore" ? "Memulihkan…" : "Pulihkan dari file"]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							ref: fileRef,
							type: "file",
							accept: "application/json,.json",
							className: "hidden",
							onChange: (e) => void handleRestoreFile(e.target.files?.[0] ?? null)
						}),
						lastBackup && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "flex items-start gap-2 rounded-[var(--radius-sm)] bg-bg-subtle px-3 py-2 text-xs text-fg-muted",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "size-3.5 mt-0.5 shrink-0 text-accent" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								"File terakhir:",
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
									className: "text-fg",
									children: new Date(lastBackup.at).toLocaleString("id-ID")
								}),
								" ",
								"· ",
								lastBackup.filename
							] })]
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 sm:grid-cols-2 xl:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Total Anggaran",
						value: formatRp(stats.totalAnggaran),
						icon: Wallet
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Total Terpakai",
						value: formatRp(stats.totalTerpakai),
						icon: CircleDollarSign,
						tone: "warning"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Total Sisa",
						value: formatRp(stats.totalSisa),
						icon: TrendingUp,
						tone: "success"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Persentase",
						value: `${stats.progress}%`,
						hint: "Progress pemakaian anggaran",
						icon: ClipboardCheck,
						tone: "accent"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 sm:grid-cols-2 lg:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Jumlah Kendaraan",
						value: `${stats.totalKendaraan} unit`,
						icon: Car
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Kendaraan Aktif",
						value: `${stats.aktif} unit`,
						hint: "Sudah ada pemakaian",
						icon: ClipboardCheck,
						tone: "accent"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Belum Dipakai",
						value: `${stats.belum} unit`,
						icon: Car,
						tone: "default"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Over Budget",
						value: `${stats.over} unit`,
						hint: stats.totalKelebihan > 0 ? formatRp(stats.totalKelebihan) : "Tidak ada kelebihan",
						icon: TriangleAlert,
						tone: stats.over > 0 ? "danger" : "default"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 sm:grid-cols-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Pagu BBM",
						value: formatRp(stats.totalPaguBbm),
						hint: `Terpakai ${formatRp(stats.totalTerpakaiBbm)}`,
						icon: CircleDollarSign,
						tone: "accent"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Pagu PKB",
						value: formatRp(stats.totalPaguPkb),
						hint: `Terpakai ${formatRp(stats.totalTerpakaiPkb)}`,
						icon: Wallet
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Pagu Pemeliharaan",
						value: formatRp(stats.totalPaguPemeliharaan),
						hint: `Terpakai ${formatRp(stats.totalTerpakaiPemeliharaan)}`,
						icon: ClipboardCheck
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Anggaran per Kelompok Aset" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: "Pagu berbeda sesuai kelompok dokumen Kendaraan 2026" })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
				className: "overflow-x-auto px-0 pb-0",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full min-w-[640px] text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "border-y border-border bg-bg-subtle/60 text-left text-xs uppercase text-fg-muted",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-5 py-2 font-medium",
								children: "Kelompok"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-2 font-medium",
								children: "Kode Rekening"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-2 font-medium",
								children: "Sub Kegiatan"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-2 font-medium text-right",
								children: "Unit"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-2 font-medium text-right",
								children: "Pagu"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-2 font-medium text-right",
								children: "Terpakai"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-2 font-medium text-right",
								children: "Sisa"
							})
						]
					}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: stats.byCategory.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "border-b border-border/70",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-5 py-2",
								children: CATEGORY_LABELS[c.kategori]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3 py-2 font-mono text-xs",
								children: officialRekening(c.kategori).kodeRekening
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3 py-2 font-mono text-xs",
								children: officialRekening(c.kategori).kodeSubKegiatan
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3 py-2 text-right tabular",
								children: c.count
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3 py-2 text-right tabular",
								children: formatRp(c.anggaran)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3 py-2 text-right tabular",
								children: formatRp(c.terpakai)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3 py-2 text-right tabular",
								children: formatRp(c.sisa)
							})
						]
					}, c.kategori)) })]
				})
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4 lg:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Grafik Pemakaian Bulanan" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: "Total biaya pemeliharaan per bulan" })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MonthlyBarChart, { data: monthData }) })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Rekap per Kategori" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: "Jumlah unit dan realisasi anggaran" })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
					className: "space-y-3",
					children: stats.byCategory.filter((c) => c.count > 0).map((c) => {
						const pct = c.anggaran > 0 ? Math.round(c.terpakai / c.anggaran * 100) : 0;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-[var(--radius-md)] border border-border bg-bg px-3 py-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-start justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm font-medium",
										children: CATEGORY_LABELS[c.kategori]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-fg-muted",
										children: [c.count, " unit"]
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "tabular text-sm font-semibold",
										children: [pct, "%"]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-2 flex justify-between text-xs text-fg-muted",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Terpakai ", formatRp(c.terpakai)] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Anggaran ", formatRp(c.anggaran)] })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mt-2 h-1.5 overflow-hidden rounded-full bg-bg-subtle",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "h-full rounded-full bg-accent transition-all",
										style: { width: `${Math.min(100, pct)}%` }
									})
								})
							]
						}, c.kategori);
					})
				})] })]
			})
		]
	});
}
//#endregion
export { RekapPage as component };
