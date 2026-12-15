import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';

interface PortEntry {
  port: string;
  protocol: 'TCP' | 'UDP' | 'TCP/UDP';
  service: string;
  category: string;
  description: string;
}

const COMMON_PORTS: PortEntry[] = [
  { port: '20 / 21', protocol: 'TCP', service: 'FTP', category: 'Dateiübertragung', description: 'File Transfer Protocol (Daten & Steuerung)' },
  { port: '22', protocol: 'TCP', service: 'SSH / SFTP', category: 'Remote', description: 'Secure Shell, SCP & SFTP' },
  { port: '23', protocol: 'TCP', service: 'Telnet', category: 'Remote', description: 'Unverschlüsselter Remote-Zugriff (veraltet)' },
  { port: '25', protocol: 'TCP', service: 'SMTP', category: 'Mail', description: 'Mail-Relay zwischen Mailservern' },
  { port: '53', protocol: 'TCP/UDP', service: 'DNS', category: 'Infrastruktur', description: 'Domain Name System (Anfragen UDP, Zonentransfer TCP)' },
  { port: '67 / 68', protocol: 'UDP', service: 'DHCP', category: 'Infrastruktur', description: 'Dynamic Host Configuration Protocol (Server 67 / Client 68)' },
  { port: '69', protocol: 'UDP', service: 'TFTP', category: 'Dateiübertragung', description: 'Trivial File Transfer Protocol (PXE-Boot)' },
  { port: '80', protocol: 'TCP', service: 'HTTP', category: 'Web', description: 'Hypertext Transfer Protocol (unverschlüsselt)' },
  { port: '88', protocol: 'TCP/UDP', service: 'Kerberos', category: 'Auth', description: 'Kerberos-Authentifizierung (Active Directory)' },
  { port: '110', protocol: 'TCP', service: 'POP3', category: 'Mail', description: 'Post Office Protocol v3' },
  { port: '123', protocol: 'UDP', service: 'NTP', category: 'Infrastruktur', description: 'Network Time Protocol (Zeitsynchronisation)' },
  { port: '143', protocol: 'TCP', service: 'IMAP', category: 'Mail', description: 'Internet Message Access Protocol' },
  { port: '161 / 162', protocol: 'UDP', service: 'SNMP', category: 'Monitoring', description: 'Simple Network Management Protocol (Queries 161 / Traps 162)' },
  { port: '179', protocol: 'TCP', service: 'BGP', category: 'Routing', description: 'Border Gateway Protocol' },
  { port: '389', protocol: 'TCP/UDP', service: 'LDAP', category: 'Auth', description: 'Lightweight Directory Access Protocol' },
  { port: '443', protocol: 'TCP/UDP', service: 'HTTPS / QUIC', category: 'Web', description: 'HTTP über TLS (TCP) & HTTP/3 QUIC (UDP)' },
  { port: '445', protocol: 'TCP', service: 'SMB / CIFS', category: 'Dateiübertragung', description: 'Windows-Dateifreigaben & Samba' },
  { port: '465', protocol: 'TCP', service: 'SMTPS', category: 'Mail', description: 'SMTP Submission über implizites TLS' },
  { port: '514', protocol: 'UDP', service: 'Syslog', category: 'Monitoring', description: 'System-Logging (RFC 5424)' },
  { port: '587', protocol: 'TCP', service: 'SMTP Submission', category: 'Mail', description: 'E-Mail-Einlieferung mit STARTTLS' },
  { port: '636', protocol: 'TCP', service: 'LDAPS', category: 'Auth', description: 'LDAP über TLS/SSL' },
  { port: '853', protocol: 'TCP/UDP', service: 'DoT / DoQ', category: 'Infrastruktur', description: 'DNS over TLS / DNS over QUIC' },
  { port: '873', protocol: 'TCP', service: 'rsync', category: 'Dateiübertragung', description: 'Rsync Daemon' },
  { port: '993', protocol: 'TCP', service: 'IMAPS', category: 'Mail', description: 'IMAP über TLS/SSL' },
  { port: '995', protocol: 'TCP', service: 'POP3S', category: 'Mail', description: 'POP3 über TLS/SSL' },
  { port: '1194', protocol: 'UDP', service: 'OpenVPN', category: 'VPN', description: 'OpenVPN Standardport (auch TCP möglich)' },
  { port: '1433', protocol: 'TCP', service: 'MSSQL', category: 'Datenbank', description: 'Microsoft SQL Server' },
  { port: '1883', protocol: 'TCP', service: 'MQTT', category: 'Messaging', description: 'Message Queuing Telemetry Transport' },
  { port: '2049', protocol: 'TCP/UDP', service: 'NFS', category: 'Dateiübertragung', description: 'Network File System' },
  { port: '2375 / 2376', protocol: 'TCP', service: 'Docker API', category: 'Container', description: 'Docker REST API (2375 unverschlüsselt, 2376 TLS)' },
  { port: '3000', protocol: 'TCP', service: 'Grafana / Dev', category: 'Monitoring', description: 'Grafana Dashboard & typischer Dev-Server' },
  { port: '3306', protocol: 'TCP', service: 'MySQL / MariaDB', category: 'Datenbank', description: 'MySQL & MariaDB Datenbankserver' },
  { port: '3389', protocol: 'TCP/UDP', service: 'RDP', category: 'Remote', description: 'Windows Remote Desktop Protocol' },
  { port: '5432', protocol: 'TCP', service: 'PostgreSQL', category: 'Datenbank', description: 'PostgreSQL Datenbankserver' },
  { port: '5672', protocol: 'TCP', service: 'AMQP', category: 'Messaging', description: 'RabbitMQ / AMQP Broker' },
  { port: '5900', protocol: 'TCP', service: 'VNC', category: 'Remote', description: 'Virtual Network Computing' },
  { port: '6379', protocol: 'TCP', service: 'Redis', category: 'Datenbank', description: 'Redis In-Memory Data Store' },
  { port: '6443', protocol: 'TCP', service: 'Kubernetes API', category: 'Container', description: 'Kubernetes API-Server (HTTPS)' },
  { port: '8080', protocol: 'TCP', service: 'HTTP-Alt / Proxy', category: 'Web', description: 'Alternativer HTTP-Port & Web-Proxys' },
  { port: '8443', protocol: 'TCP', service: 'HTTPS-Alt', category: 'Web', description: 'Alternativer HTTPS-Port' },
  { port: '9090', protocol: 'TCP', service: 'Prometheus', category: 'Monitoring', description: 'Prometheus Server & Web-UI' },
  { port: '9200', protocol: 'TCP', service: 'Elasticsearch', category: 'Datenbank', description: 'Elasticsearch HTTP REST API' },
  { port: '27017', protocol: 'TCP', service: 'MongoDB', category: 'Datenbank', description: 'MongoDB Standardport' },
  { port: '51820', protocol: 'UDP', service: 'WireGuard', category: 'VPN', description: 'WireGuard VPN-Tunnel' },
];

export function CommonPortsTool() {
  const [query, setQuery] = useState('');
  const [protocolFilter, setProtocolFilter] = useState<'ALL' | 'TCP' | 'UDP'>('ALL');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return COMMON_PORTS.filter((entry) => {
      if (protocolFilter !== 'ALL' && !entry.protocol.includes(protocolFilter)) {
        return false;
      }
      if (!q) return true;
      return (
        entry.port.toLowerCase().includes(q) ||
        entry.service.toLowerCase().includes(q) ||
        entry.category.toLowerCase().includes(q) ||
        entry.description.toLowerCase().includes(q)
      );
    });
  }, [query, protocolFilter]);

  return (
    <div className="space-y-4">
      <div className="sf-card flex flex-wrap items-center gap-3 p-3.5">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--sf-text-subtle)]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Nach Port, Dienst, Kategorie oder Beschreibung filtern (z. B. 443, SSH, VPN)…"
            className="sf-input w-full pl-8"
          />
        </div>

        <div className="inline-flex rounded-[6px] border border-[var(--sf-border)] bg-[var(--sf-bg)] p-0.5">
          {(['ALL', 'TCP', 'UDP'] as const).map((proto) => (
            <button
              key={proto}
              type="button"
              onClick={() => setProtocolFilter(proto)}
              className={`rounded-[5px] px-2.5 py-1 text-xs font-medium cursor-pointer ${
                protocolFilter === proto
                  ? 'bg-[var(--sf-accent)] text-white'
                  : 'text-[var(--sf-text-muted)] hover:text-[var(--sf-text)]'
              }`}
            >
              {proto === 'ALL' ? 'Alle' : proto}
            </button>
          ))}
        </div>

        <span className="sf-tabular text-xs text-[var(--sf-text-subtle)]">
          {filtered.length} / {COMMON_PORTS.length} Einträge
        </span>
      </div>

      <div className="sf-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--sf-border)] bg-[var(--sf-surface-2)] text-[11px] uppercase tracking-wider text-[var(--sf-text-subtle)]">
                <th className="px-4 py-2.5 font-semibold">Port</th>
                <th className="px-4 py-2.5 font-semibold">Protokoll</th>
                <th className="px-4 py-2.5 font-semibold">Dienst</th>
                <th className="px-4 py-2.5 font-semibold">Kategorie</th>
                <th className="px-4 py-2.5 font-semibold">Beschreibung</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--sf-border)]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-[var(--sf-text-muted)]">
                    Keine passenden Ports gefunden.
                  </td>
                </tr>
              ) : (
                filtered.map((entry) => (
                  <tr
                    key={`${entry.port}-${entry.service}`}
                    className="hover:bg-[var(--sf-surface-2)]/60"
                  >
                    <td className="sf-tabular whitespace-nowrap px-4 py-2.5 font-mono font-semibold text-[var(--sf-accent)]">
                      {entry.port}
                    </td>
                    <td className="whitespace-nowrap px-4 py-2.5">
                      <span className="rounded border border-[var(--sf-border)] bg-[var(--sf-bg)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--sf-text-muted)]">
                        {entry.protocol}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-2.5 font-medium text-[var(--sf-text)]">
                      {entry.service}
                    </td>
                    <td className="whitespace-nowrap px-4 py-2.5 text-[var(--sf-text-muted)]">
                      {entry.category}
                    </td>
                    <td className="px-4 py-2.5 text-[var(--sf-text-muted)]">{entry.description}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
