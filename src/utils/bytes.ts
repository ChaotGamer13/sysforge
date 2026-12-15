/**
 * Converts a byte slice into a hexadecimal string with optional separator and casing.
 */
export function bytesToHex(bytes: Uint8Array, separator = '', uppercase = false): string {
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join(separator);
  return uppercase ? hex.toUpperCase() : hex;
}
