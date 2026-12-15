export interface PasswordOptions {
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  numbers: boolean;
  symbols: boolean;
  excludeAmbiguous: boolean;
}

const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const LOWER = 'abcdefghijklmnopqrstuvwxyz';
const DIGITS = '0123456789';
const SYMBOLS = '!@#$%^&*()-_=+[]{}|;:,.<>?';
const AMBIGUOUS = new Set(['0', 'O', '1', 'l', 'I']);

export function buildCharset(options: PasswordOptions): string {
  let pool = '';
  if (options.uppercase) pool += UPPER;
  if (options.lowercase) pool += LOWER;
  if (options.numbers) pool += DIGITS;
  if (options.symbols) pool += SYMBOLS;

  if (options.excludeAmbiguous) {
    pool = [...pool].filter((ch) => !AMBIGUOUS.has(ch)).join('');
  }
  return pool;
}

/**
 * Cryptographically secure uniform random integer in [0, max) using rejection sampling.
 */
function secureRandomIndex(max: number): number {
  const buf = new Uint32Array(1);
  const limit = Math.floor(0x100000000 / max) * max;
  let value = 0;
  do {
    crypto.getRandomValues(buf);
    value = buf[0] ?? 0;
  } while (value >= limit);
  return value % max;
}

export function generateSecurePassword(options: PasswordOptions): string {
  const pool = buildCharset(options);
  if (!pool || options.length <= 0) return '';

  const chars: string[] = [];
  for (let i = 0; i < options.length; i++) {
    const idx = secureRandomIndex(pool.length);
    chars.push(pool[idx] ?? '');
  }
  return chars.join('');
}

export function generateSecureHexToken(byteLength: number): string {
  const clamped = Math.max(1, Math.min(256, byteLength));
  const bytes = new Uint8Array(clamped);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export function calculateEntropyBits(length: number, poolSize: number): number {
  if (length <= 0 || poolSize <= 1) return 0;
  return length * Math.log2(poolSize);
}

export function classifyEntropy(bits: number): { label: string; tone: 'danger' | 'warning' | 'success' } {
  if (bits < 50) return { label: 'Schwach', tone: 'danger' };
  if (bits < 80) return { label: 'Mittel', tone: 'warning' };
  if (bits < 110) return { label: 'Stark', tone: 'success' };
  return { label: 'Sehr stark', tone: 'success' };
}
