export type StorageUnitId =
  | 'b'
  | 'B'
  | 'KB'
  | 'MB'
  | 'GB'
  | 'TB'
  | 'PB'
  | 'KiB'
  | 'MiB'
  | 'GiB'
  | 'TiB'
  | 'PiB';

export interface StorageUnitMeta {
  id: StorageUnitId;
  label: string;
  group: 'base' | 'decimal' | 'binary';
  bytesFactor: number;
}

export const STORAGE_UNITS: StorageUnitMeta[] = [
  { id: 'b', label: 'Bit (b)', group: 'base', bytesFactor: 0.125 },
  { id: 'B', label: 'Byte (B)', group: 'base', bytesFactor: 1 },
  { id: 'KB', label: 'Kilobyte (KB · 10³)', group: 'decimal', bytesFactor: 1e3 },
  { id: 'MB', label: 'Megabyte (MB · 10⁶)', group: 'decimal', bytesFactor: 1e6 },
  { id: 'GB', label: 'Gigabyte (GB · 10⁹)', group: 'decimal', bytesFactor: 1e9 },
  { id: 'TB', label: 'Terabyte (TB · 10¹²)', group: 'decimal', bytesFactor: 1e12 },
  { id: 'PB', label: 'Petabyte (PB · 10¹⁵)', group: 'decimal', bytesFactor: 1e15 },
  { id: 'KiB', label: 'Kibibyte (KiB · 2¹⁰)', group: 'binary', bytesFactor: 1024 },
  { id: 'MiB', label: 'Mebibyte (MiB · 2²⁰)', group: 'binary', bytesFactor: 1024 ** 2 },
  { id: 'GiB', label: 'Gibibyte (GiB · 2³⁰)', group: 'binary', bytesFactor: 1024 ** 3 },
  { id: 'TiB', label: 'Tebibyte (TiB · 2⁴⁰)', group: 'binary', bytesFactor: 1024 ** 4 },
  { id: 'PiB', label: 'Pebibyte (PiB · 2⁵⁰)', group: 'binary', bytesFactor: 1024 ** 5 },
];

const UNIT_MAP = new Map(STORAGE_UNITS.map((u) => [u.id, u]));

export function convertStorageValue(
  value: number,
  fromUnit: StorageUnitId,
): Record<StorageUnitId, number> | null {
  if (!Number.isFinite(value) || value < 0) return null;
  const meta = UNIT_MAP.get(fromUnit);
  if (!meta) return null;

  const bytes = value * meta.bytesFactor;
  const result = {} as Record<StorageUnitId, number>;
  for (const unit of STORAGE_UNITS) {
    result[unit.id] = bytes / unit.bytesFactor;
  }
  return result;
}

export function formatStorageNumber(num: number): string {
  if (!Number.isFinite(num)) return '—';
  if (num === 0) return '0';
  if (num >= 1e15 || (num > 0 && num < 1e-6)) {
    return num.toExponential(4);
  }
  if (Number.isInteger(num)) {
    return num.toLocaleString('de-DE');
  }
  return num.toLocaleString('de-DE', { maximumFractionDigits: 6 });
}
