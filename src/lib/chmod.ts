export interface PermissionTriad {
  read: boolean;
  write: boolean;
  execute: boolean;
}

export interface ChmodState {
  owner: PermissionTriad;
  group: PermissionTriad;
  others: PermissionTriad;
  setuid: boolean;
  setgid: boolean;
  sticky: boolean;
}

function triadToDigit(t: PermissionTriad): number {
  return (t.read ? 4 : 0) + (t.write ? 2 : 0) + (t.execute ? 1 : 0);
}

function digitToTriad(digit: number): PermissionTriad {
  return {
    read: Boolean(digit & 4),
    write: Boolean(digit & 2),
    execute: Boolean(digit & 1),
  };
}

export function chmodToOctal(state: ChmodState): string {
  const special = (state.setuid ? 4 : 0) + (state.setgid ? 2 : 0) + (state.sticky ? 1 : 0);
  const o = triadToDigit(state.owner);
  const g = triadToDigit(state.group);
  const t = triadToDigit(state.others);
  return `${special}${o}${g}${t}`;
}

export function chmodToSymbolic(state: ChmodState): string {
  const oExec = state.setuid
    ? state.owner.execute
      ? 's'
      : 'S'
    : state.owner.execute
      ? 'x'
      : '-';
  const gExec = state.setgid
    ? state.group.execute
      ? 's'
      : 'S'
    : state.group.execute
      ? 'x'
      : '-';
  const tExec = state.sticky
    ? state.others.execute
      ? 't'
      : 'T'
    : state.others.execute
      ? 'x'
      : '-';

  return [
    state.owner.read ? 'r' : '-',
    state.owner.write ? 'w' : '-',
    oExec,
    state.group.read ? 'r' : '-',
    state.group.write ? 'w' : '-',
    gExec,
    state.others.read ? 'r' : '-',
    state.others.write ? 'w' : '-',
    tExec,
  ].join('');
}

export function parseOctalToChmod(input: string): ChmodState | null {
  const trimmed = input.trim();
  if (!/^[0-7]{3,4}$/.test(trimmed)) return null;
  const padded = trimmed.length === 3 ? `0${trimmed}` : trimmed;
  const s = Number(padded[0]);
  const o = Number(padded[1]);
  const g = Number(padded[2]);
  const t = Number(padded[3]);

  return {
    setuid: Boolean(s & 4),
    setgid: Boolean(s & 2),
    sticky: Boolean(s & 1),
    owner: digitToTriad(o),
    group: digitToTriad(g),
    others: digitToTriad(t),
  };
}

export function parseSymbolicToChmod(input: string): ChmodState | null {
  let s = input.trim();
  if (s.length === 10 && /^[-dlcbps]/.test(s)) {
    s = s.slice(1);
  }
  if (s.length !== 9) return null;

  const chars = [...s];
  const [or, ow, ox, gr, gw, gx, tr, tw, tx] = chars;
  if (!or || !ow || !ox || !gr || !gw || !gx || !tr || !tw || !tx) return null;

  if (!['r', '-'].includes(or) || !['w', '-'].includes(ow) || !['x', '-', 's', 'S'].includes(ox)) {
    return null;
  }
  if (!['r', '-'].includes(gr) || !['w', '-'].includes(gw) || !['x', '-', 's', 'S'].includes(gx)) {
    return null;
  }
  if (!['r', '-'].includes(tr) || !['w', '-'].includes(tw) || !['x', '-', 't', 'T'].includes(tx)) {
    return null;
  }

  return {
    owner: { read: or === 'r', write: ow === 'w', execute: ox === 'x' || ox === 's' },
    group: { read: gr === 'r', write: gw === 'w', execute: gx === 'x' || gx === 's' },
    others: { read: tr === 'r', write: tw === 'w', execute: tx === 'x' || tx === 't' },
    setuid: ox === 's' || ox === 'S',
    setgid: gx === 's' || gx === 'S',
    sticky: tx === 't' || tx === 'T',
  };
}
