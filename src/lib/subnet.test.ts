import { describe, expect, it } from 'vitest';
import { calculateSubnet } from './subnet';

describe('calculateSubnet', () => {
  it('calculates a standard /24 private network', () => {
    const res = calculateSubnet('192.168.1.42/24');
    expect('error' in res).toBe(false);
    if ('error' in res) return;

    expect(res.networkAddress).toBe('192.168.1.0');
    expect(res.broadcastAddress).toBe('192.168.1.255');
    expect(res.subnetMask).toBe('255.255.255.0');
    expect(res.wildcardMask).toBe('0.0.0.255');
    expect(res.firstHost).toBe('192.168.1.1');
    expect(res.lastHost).toBe('192.168.1.254');
    expect(res.totalAddresses).toBe(256);
    expect(res.usableHosts).toBe(254);
  });

  it('handles /31 RFC 3021 point-to-point links', () => {
    const res = calculateSubnet('10.0.0.5', 31);
    expect('error' in res).toBe(false);
    if ('error' in res) return;

    expect(res.networkAddress).toBe('10.0.0.4');
    expect(res.broadcastAddress).toBe('10.0.0.5');
    expect(res.firstHost).toBe('10.0.0.4');
    expect(res.lastHost).toBe('10.0.0.5');
    expect(res.usableHosts).toBe(2);
  });

  it('handles /32 single host routes', () => {
    const res = calculateSubnet('8.8.8.8/32');
    expect('error' in res).toBe(false);
    if ('error' in res) return;

    expect(res.networkAddress).toBe('8.8.8.8');
    expect(res.broadcastAddress).toBe('8.8.8.8');
    expect(res.usableHosts).toBe(1);
    expect(res.subnetMask).toBe('255.255.255.255');
  });

  it('rejects invalid IPv4 addresses and out-of-range CIDR prefixes', () => {
    expect('error' in calculateSubnet('999.1.1.1/24')).toBe(true);
    expect('error' in calculateSubnet('192.168.1.1/33')).toBe(true);
    expect('error' in calculateSubnet('192.168.1', 24)).toBe(true);
  });
});
