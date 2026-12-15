export type DataSizeUnit = 'KB' | 'MB' | 'GB' | 'TB' | 'KiB' | 'MiB' | 'GiB' | 'TiB';
export type SpeedUnit = 'Kbps' | 'Mbps' | 'Gbps' | 'KB/s' | 'MB/s' | 'GB/s';

const SIZE_TO_BYTES: Record<DataSizeUnit, number> = {
  KB: 1e3,
  MB: 1e6,
  GB: 1e9,
  TB: 1e12,
  KiB: 1024,
  MiB: 1024 ** 2,
  GiB: 1024 ** 3,
  TiB: 1024 ** 4,
};

const SPEED_TO_BITS_PER_SEC: Record<SpeedUnit, number> = {
  Kbps: 1e3,
  Mbps: 1e6,
  Gbps: 1e9,
  'KB/s': 8e3,
  'MB/s': 8e6,
  'GB/s': 8e9,
};

export interface TransferResult {
  totalBytes: number;
  effectiveBitsPerSecond: number;
  effectiveMegabytesPerSecond: number;
  effectiveMebibytesPerSecond: number;
  seconds: number;
  formattedDuration: string;
}

export function formatDuration(totalSeconds: number): string {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) return '—';
  if (totalSeconds === 0) return '0 s';
  if (totalSeconds < 1) return `${(totalSeconds * 1000).toFixed(1)} ms`;
  if (totalSeconds < 60) return `${totalSeconds.toFixed(2)} s`;

  const rounded = Math.round(totalSeconds);
  const days = Math.floor(rounded / 86400);
  const hours = Math.floor((rounded % 86400) / 3600);
  const minutes = Math.floor((rounded % 3600) / 60);
  const secs = rounded % 60;

  const parts: string[] = [];
  if (days > 0) parts.push(`${days} d`);
  if (hours > 0) parts.push(`${hours} h`);
  if (minutes > 0) parts.push(`${minutes} min`);
  if (secs > 0 || parts.length === 0) parts.push(`${secs} s`);
  return parts.join(' ');
}

export function calculateTransferTime(
  sizeValue: number,
  sizeUnit: DataSizeUnit,
  speedValue: number,
  speedUnit: SpeedUnit,
  overheadPercent = 0,
): TransferResult | null {
  if (!Number.isFinite(sizeValue) || !Number.isFinite(speedValue) || sizeValue < 0 || speedValue <= 0) {
    return null;
  }
  const clampedOverhead = Math.min(90, Math.max(0, overheadPercent));
  const totalBytes = sizeValue * SIZE_TO_BYTES[sizeUnit];
  const rawBitsPerSec = speedValue * SPEED_TO_BITS_PER_SEC[speedUnit];
  const effectiveBitsPerSecond = rawBitsPerSec * (1 - clampedOverhead / 100);
  if (effectiveBitsPerSecond <= 0) return null;

  const totalBits = totalBytes * 8;
  const seconds = totalBits / effectiveBitsPerSecond;
  const bytesPerSec = effectiveBitsPerSecond / 8;

  return {
    totalBytes,
    effectiveBitsPerSecond,
    effectiveMegabytesPerSecond: bytesPerSec / 1e6,
    effectiveMebibytesPerSecond: bytesPerSec / (1024 * 1024),
    seconds,
    formattedDuration: formatDuration(seconds),
  };
}
