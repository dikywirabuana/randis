/**
 * Tahun anggaran mengikuti tahun kalender berjalan.
 * Otomatis berganti saat tahun berganti (tanpa edit manual).
 */
export function getAnggaranYear(now: Date = new Date()): number {
  return now.getFullYear();
}

export function anggaranYearLabel(now?: Date): string {
  return `Tahun Anggaran ${getAnggaranYear(now)}`;
}

export function anggaranYearShort(now?: Date): string {
  return `TA ${getAnggaranYear(now)}`;
}
