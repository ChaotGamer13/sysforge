import {
  Binary,
  Braces,
  CalendarClock,
  Clock,
  Code2,
  FileDiff,
  FileKey2,
  Gauge,
  HardDrive,
  Hash,
  KeyRound,
  Monitor,
  Network,
  Server,
  ShieldCheck,
  TableProperties,
  TicketCheck,
} from 'lucide-react';
import type { ToolCategory, ToolCategoryId, ToolDefinition } from '../types/tools';
import { Base64UrlTool } from './coding/Base64UrlTool';
import { HashGeneratorTool } from './coding/HashGeneratorTool';
import { JsonYamlTool } from './coding/JsonYamlTool';
import { JwtDecoderTool } from './coding/JwtDecoderTool';
import { StorageConverterTool } from './desktop/StorageConverterTool';
import { TextDiffTool } from './desktop/TextDiffTool';
import { TimestampConverterTool } from './desktop/TimestampConverterTool';
import { BandwidthCalculatorTool } from './networking/BandwidthCalculatorTool';
import { CommonPortsTool } from './networking/CommonPortsTool';
import { Ipv4SubnetTool } from './networking/Ipv4SubnetTool';
import { ChmodCalculatorTool } from './sysadmin/ChmodCalculatorTool';
import { CronParserTool } from './sysadmin/CronParserTool';
import { PasswordGeneratorTool } from './sysadmin/PasswordGeneratorTool';
import { X509InspectorTool } from './sysadmin/X509InspectorTool';

export const TOOL_CATEGORIES: ToolCategory[] = [
  {
    id: 'networking',
    name: 'Networking',
    shortName: 'Networking',
    description: 'Subnetze, CIDR-Berechnungen, Standardports und Übertragungszeiten.',
    icon: Network,
  },
  {
    id: 'sysadmin',
    name: 'Sysadmin & Linux',
    shortName: 'Sysadmin',
    description: 'Linux-Dateirechte, Cron-Ausdrücke und kryptografische Passwörter.',
    icon: Server,
  },
  {
    id: 'coding',
    name: 'Coding & Data',
    shortName: 'Coding',
    description: 'JSON/YAML-Verarbeitung, Prüfsummen und Base64/URL-Codierung.',
    icon: Code2,
  },
  {
    id: 'desktop',
    name: 'Desktop & Utilities',
    shortName: 'Desktop',
    description: 'Speichereinheiten, Zeitstempel und Konfigurations-Vergleich.',
    icon: Monitor,
  },
];

export const TOOLS: ToolDefinition[] = [
  // 1) Networking
  {
    id: 'ipv4-subnet',
    name: 'IPv4 Subnet / CIDR Calculator',
    shortDescription: 'Netzwerk, Broadcast, Subnetzmaske, Wildcard, Host-Range & Binäransicht.',
    category: 'networking',
    icon: Network,
    keywords: ['ip', 'ipv4', 'subnet', 'cidr', 'netzwerk', 'maske', 'broadcast', 'wildcard', 'hosts'],
    component: Ipv4SubnetTool,
  },
  {
    id: 'common-ports',
    name: 'Common Ports & Protocols',
    shortDescription: 'Durchsuchbare Offline-Referenz für TCP/UDP-Standardports und Dienste.',
    category: 'networking',
    icon: TableProperties,
    keywords: ['port', 'ports', 'tcp', 'udp', 'ssh', 'http', 'https', 'dns', 'firewall', 'protokoll'],
    component: CommonPortsTool,
  },
  {
    id: 'bandwidth-calculator',
    name: 'Bandwidth & Transfer Time',
    shortDescription: 'Übertragungsdauer aus Dateigröße, Bandbreite und Protokoll-Overhead berechnen.',
    category: 'networking',
    icon: Gauge,
    keywords: ['bandbreite', 'bandwidth', 'transfer', 'download', 'upload', 'mbps', 'gbps', 'zeit'],
    component: BandwidthCalculatorTool,
  },

  // 2) Sysadmin & Linux
  {
    id: 'chmod-calculator',
    name: 'Linux Chmod Calculator',
    shortDescription: 'Interaktive Berechtigungen (Owner/Group/Others) ↔ Oktal 0755 & Symbolisch.',
    category: 'sysadmin',
    icon: ShieldCheck,
    keywords: ['chmod', 'linux', 'permissions', 'rechte', 'oktal', 'rwx', '0755', 'setuid', 'sticky'],
    component: ChmodCalculatorTool,
  },
  {
    id: 'cron-parser',
    name: 'Cron Expression Parser',
    shortDescription: 'Cron-Syntax validieren, Klartext-Erklärung und nächste Ausführungszeiten.',
    category: 'sysadmin',
    icon: CalendarClock,
    keywords: ['cron', 'crontab', 'schedule', 'zeitplan', 'systemd', 'timer', 'linux'],
    component: CronParserTool,
  },
  {
    id: 'password-generator',
    name: 'Password & Token Generator',
    shortDescription: 'Kryptografisch sichere Passwörter & Hex-Tokens via Web Crypto API + Entropie.',
    category: 'sysadmin',
    icon: KeyRound,
    keywords: ['passwort', 'password', 'token', 'key', 'secret', 'crypto', 'entropie', 'zufall'],
    component: PasswordGeneratorTool,
  },
  {
    id: 'x509-inspector',
    name: 'X.509 / PEM Certificate Inspector',
    shortDescription: 'SSL/TLS-Zertifikate (.pem/.crt) lokal parsen: Subject, Issuer, SANs, Ablauf & SHA-256.',
    category: 'sysadmin',
    icon: FileKey2,
    keywords: ['x509', 'pem', 'crt', 'ssl', 'tls', 'zertifikat', 'certificate', 'san', 'fingerprint'],
    component: X509InspectorTool,
  },

  // 3) Coding & Data
  {
    id: 'jwt-decoder',
    name: 'JWT Decoder & Inspector',
    shortDescription: 'Header, Payload & Algorithmus lokal dekodieren inkl. Ablaufprüfung (exp/iat/nbf).',
    category: 'coding',
    icon: TicketCheck,
    keywords: ['jwt', 'json web token', 'bearer', 'auth', 'claims', 'exp', 'base64url'],
    component: JwtDecoderTool,
  },
  {
    id: 'json-yaml-formatter',
    name: 'JSON / YAML Formatter',
    shortDescription: 'Pretty-Print, Minify, Syntax-Validierung und Konvertierung JSON ↔ YAML.',
    category: 'coding',
    icon: Braces,
    keywords: ['json', 'yaml', 'yml', 'format', 'pretty', 'minify', 'validator', 'config', 'konvertieren'],
    component: JsonYamlTool,
  },
  {
    id: 'hash-generator',
    name: 'Hash & Checksum Generator',
    shortDescription: 'SHA-1, SHA-256 & SHA-512 lokal berechnen und mit Soll-Hash vergleichen.',
    category: 'coding',
    icon: Hash,
    keywords: ['hash', 'checksum', 'sha1', 'sha256', 'sha512', 'prüfsumme', 'digest', 'verifizieren'],
    component: HashGeneratorTool,
  },
  {
    id: 'base64-url-codec',
    name: 'Base64 & URL Encoder/Decoder',
    shortDescription: 'UTF-8-sichere Base64- (inkl. URL-safe) und URL-Codierung/-Dekodierung.',
    category: 'coding',
    icon: Binary,
    keywords: ['base64', 'url', 'encode', 'decode', 'uri', 'percent', 'utf8'],
    component: Base64UrlTool,
  },

  // 4) Desktop & Utilities
  {
    id: 'storage-converter',
    name: 'Storage & Byte Converter',
    shortDescription: 'Umrechnung zwischen Dezimal (KB/MB/GB/TB) und Binär (KiB/MiB/GiB/TiB).',
    category: 'desktop',
    icon: HardDrive,
    keywords: ['byte', 'bytes', 'kb', 'mb', 'gb', 'tb', 'kib', 'mib', 'gib', 'tib', 'speicher', 'unit'],
    component: StorageConverterTool,
  },
  {
    id: 'timestamp-converter',
    name: 'Unix Timestamp & ISO-8601',
    shortDescription: 'Live-Unix-Uhr sowie Konvertierung zwischen Epoch-Sekunden/ms, UTC & Lokalzeit.',
    category: 'desktop',
    icon: Clock,
    keywords: ['unix', 'timestamp', 'epoch', 'iso', 'iso8601', 'datum', 'zeit', 'utc', 'uhr'],
    component: TimestampConverterTool,
  },
  {
    id: 'text-diff-viewer',
    name: 'Text & Config Diff Viewer',
    shortDescription: 'Zwei Texte oder Konfigurationsdateien nebeneinander zeilenweise vergleichen.',
    category: 'desktop',
    icon: FileDiff,
    keywords: ['diff', 'vergleich', 'compare', 'config', 'text', 'patch', 'zeilen'],
    component: TextDiffTool,
  },
];

export const VALID_TOOL_IDS = new Set(TOOLS.map((t) => t.id));

export function getToolById(id: string): ToolDefinition | undefined {
  return TOOLS.find((t) => t.id === id);
}

export function getCategoryById(id: ToolCategoryId): ToolCategory | undefined {
  return TOOL_CATEGORIES.find((c) => c.id === id);
}

export function getToolsByCategory(categoryId: ToolCategoryId): ToolDefinition[] {
  return TOOLS.filter((t) => t.category === categoryId);
}
