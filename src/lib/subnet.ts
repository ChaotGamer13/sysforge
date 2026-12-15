export interface SubnetResult {
  inputIp: string;
  cidr: number;
  networkAddress: string;
  broadcastAddress: string;
  subnetMask: string;
  wildcardMask: string;
  firstHost: string;
  lastHost: string;
  totalAddresses: number;
  usableHosts: number;
  ipBinary: string;
  maskBinary: string;
  scope: string;
}

export function parseIpv4ToUint32(ip: string): number | null {
  const trimmed = ip.trim();
  const parts = trimmed.split('.');
  if (parts.length !== 4) return null;

  let result = 0;
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) return null;
    if (part.length > 1 && part.startsWith('0')) return null;
    const num = Number(part);
    if (!Number.isInteger(num) || num < 0 || num > 255) return null;
    result = ((result << 8) | num) >>> 0;
  }
  return result;
}

export function uint32ToIpv4(value: number): string {
  const v = value >>> 0;
  return [(v >>> 24) & 255, (v >>> 16) & 255, (v >>> 8) & 255, v & 255].join('.');
}

export function uint32ToBinary(value: number): string {
  const v = value >>> 0;
  return [
    ((v >>> 24) & 255).toString(2).padStart(8, '0'),
    ((v >>> 16) & 255).toString(2).padStart(8, '0'),
    ((v >>> 8) & 255).toString(2).padStart(8, '0'),
    (v & 255).toString(2).padStart(8, '0'),
  ].join('.');
}

function classifyScope(ipInt: number): string {
  const first = (ipInt >>> 24) & 255;
  const second = (ipInt >>> 16) & 255;
  if (first === 10) return 'Privat (RFC 1918 · 10.0.0.0/8)';
  if (first === 172 && second >= 16 && second <= 31) return 'Privat (RFC 1918 · 172.16.0.0/12)';
  if (first === 192 && second === 168) return 'Privat (RFC 1918 · 192.168.0.0/16)';
  if (first === 127) return 'Loopback (127.0.0.0/8)';
  if (first === 169 && second === 254) return 'Link-Local (169.254.0.0/16)';
  if (first === 100 && second >= 64 && second <= 127) return 'CGNAT (RFC 6598 · 100.64.0.0/10)';
  if (first >= 224 && first <= 239) return 'Multicast (224.0.0.0/4)';
  if (first >= 240) return 'Reserviert (240.0.0.0/4)';
  return 'Öffentlich (Global Unicast)';
}

export function calculateSubnet(ipInput: string, cidrInput?: number): SubnetResult | { error: string } {
  let ipStr = ipInput.trim();
  let cidr = cidrInput;

  if (ipStr.includes('/')) {
    const [rawIp, rawCidr, ...rest] = ipStr.split('/');
    if (rest.length > 0 || !rawIp || rawCidr === undefined || rawCidr === '') {
      return { error: 'Ungültiges CIDR-Format. Erwartet z. B. 192.168.1.10/24.' };
    }
    if (!/^\d{1,2}$/.test(rawCidr.trim())) {
      return { error: 'Präfixlänge muss eine ganze Zahl zwischen 0 und 32 sein.' };
    }
    ipStr = rawIp.trim();
    cidr = Number(rawCidr.trim());
  }

  if (cidr === undefined || !Number.isInteger(cidr) || cidr < 0 || cidr > 32) {
    return { error: 'Präfixlänge muss zwischen /0 und /32 liegen.' };
  }

  const ipInt = parseIpv4ToUint32(ipStr);
  if (ipInt === null) {
    return { error: 'Ungültige IPv4-Adresse. Erwartet vier Oktette (0–255).' };
  }

  const maskInt = cidr === 0 ? 0 : (0xffffffff << (32 - cidr)) >>> 0;
  const wildcardInt = (~maskInt) >>> 0;
  const networkInt = (ipInt & maskInt) >>> 0;
  const broadcastInt = (networkInt | wildcardInt) >>> 0;
  const totalAddresses = Math.pow(2, 32 - cidr);

  let usableHosts: number;
  let firstHostInt: number;
  let lastHostInt: number;

  if (cidr === 32) {
    usableHosts = 1;
    firstHostInt = networkInt;
    lastHostInt = networkInt;
  } else if (cidr === 31) {
    // RFC 3021 point-to-point link
    usableHosts = 2;
    firstHostInt = networkInt;
    lastHostInt = broadcastInt;
  } else {
    usableHosts = Math.max(0, totalAddresses - 2);
    firstHostInt = (networkInt + 1) >>> 0;
    lastHostInt = (broadcastInt - 1) >>> 0;
  }

  return {
    inputIp: uint32ToIpv4(ipInt),
    cidr,
    networkAddress: uint32ToIpv4(networkInt),
    broadcastAddress: uint32ToIpv4(broadcastInt),
    subnetMask: uint32ToIpv4(maskInt),
    wildcardMask: uint32ToIpv4(wildcardInt),
    firstHost: uint32ToIpv4(firstHostInt),
    lastHost: uint32ToIpv4(lastHostInt),
    totalAddresses,
    usableHosts,
    ipBinary: uint32ToBinary(ipInt),
    maskBinary: uint32ToBinary(maskInt),
    scope: classifyScope(ipInt),
  };
}
