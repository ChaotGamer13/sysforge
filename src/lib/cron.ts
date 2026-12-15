export interface CronParseResult {
  valid: boolean;
  error?: string;
  normalizedExpression?: string;
  description?: string;
  nextRuns: Date[];
}

const ALIASES: Record<string, string> = {
  '@yearly': '0 0 1 1 *',
  '@annually': '0 0 1 1 *',
  '@monthly': '0 0 1 * *',
  '@weekly': '0 0 * * 0',
  '@daily': '0 0 * * *',
  '@midnight': '0 0 * * *',
  '@hourly': '0 * * * *',
};

const MONTH_NAMES: Record<string, number> = {
  jan: 1,
  feb: 2,
  mar: 3,
  apr: 4,
  may: 5,
  jun: 6,
  jul: 7,
  aug: 8,
  sep: 9,
  oct: 10,
  nov: 11,
  dec: 12,
};

const DOW_NAMES: Record<string, number> = {
  sun: 0,
  mon: 1,
  tue: 2,
  wed: 3,
  thu: 4,
  fri: 5,
  sat: 6,
};

const DOW_LABELS_DE = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
const MONTH_LABELS_DE = [
  '',
  'Januar',
  'Februar',
  'März',
  'April',
  'Mai',
  'Juni',
  'Juli',
  'August',
  'September',
  'Oktober',
  'November',
  'Dezember',
];

function parseAtom(
  token: string,
  min: number,
  max: number,
  names?: Record<string, number>,
  allowSevenAsZero = false,
): number | null {
  const lower = token.toLowerCase();
  if (names && lower in names) {
    return names[lower] ?? null;
  }
  if (!/^\d+$/.test(token)) return null;
  let num = Number(token);
  if (allowSevenAsZero && num === 7) num = 0;
  if (num < min || num > max) return null;
  return num;
}

function parseField(
  field: string,
  min: number,
  max: number,
  label: string,
  names?: Record<string, number>,
  allowSevenAsZero = false,
): { values: Set<number>; isWildcard: boolean } | { error: string } {
  const trimmed = field.trim();
  if (!trimmed) return { error: `Feld „${label}“ darf nicht leer sein.` };

  const values = new Set<number>();
  const isWildcard = trimmed === '*';
  const segments = trimmed.split(',');

  for (const seg of segments) {
    if (!seg) return { error: `Ungültige Liste im Feld „${label}“.` };
    const [rangePart, stepPart, ...extra] = seg.split('/');
    if (extra.length > 0 || rangePart === undefined) {
      return { error: `Ungültige Schritt-Syntax „${seg}“ im Feld „${label}“.` };
    }

    let step = 1;
    if (stepPart !== undefined) {
      if (!/^\d+$/.test(stepPart)) {
        return { error: `Ungültiger Schrittwert „${stepPart}“ im Feld „${label}“.` };
      }
      step = Number(stepPart);
      if (step < 1) {
        return { error: `Schrittwert muss ≥ 1 sein im Feld „${label}“.` };
      }
    }

    if (rangePart === '*') {
      for (let v = min; v <= max; v += step) values.add(v);
      continue;
    }

    if (rangePart.includes('-')) {
      const [startStr, endStr, ...rest] = rangePart.split('-');
      if (rest.length > 0 || !startStr || !endStr) {
        return { error: `Ungültiger Bereich „${rangePart}“ im Feld „${label}“.` };
      }
      const start = parseAtom(startStr, min, max, names, allowSevenAsZero);
      const end = parseAtom(endStr, min, max, names, allowSevenAsZero);
      if (start === null || end === null || start > end) {
        return { error: `Ungültiger Bereich „${rangePart}“ im Feld „${label}“ (${min}–${max}).` };
      }
      for (let v = start; v <= end; v += step) values.add(v);
      continue;
    }

    const single = parseAtom(rangePart, min, max, names, allowSevenAsZero);
    if (single === null) {
      return { error: `Ungültiger Wert „${rangePart}“ im Feld „${label}“ (${min}–${max}).` };
    }
    if (stepPart !== undefined) {
      for (let v = single; v <= max; v += step) values.add(v);
    } else {
      values.add(single);
    }
  }

  return { values, isWildcard };
}

function describeCron(
  minStr: string,
  hourStr: string,
  domStr: string,
  monthStr: string,
  dowStr: string,
  parsed: {
    minutes: Set<number>;
    hours: Set<number>;
    months: Set<number>;
    dows: Set<number>;
  },
): string {
  const parts: string[] = [];

  if (minStr === '*' && hourStr === '*') {
    parts.push('Jede Minute');
  } else if (minStr.startsWith('*/') && hourStr === '*') {
    parts.push(`Alle ${minStr.slice(2)} Minuten`);
  } else if (hourStr === '*') {
    parts.push(`Jede Stunde zur Minute ${minStr}`);
  } else if (hourStr.startsWith('*/') && /^\d+$/.test(minStr)) {
    parts.push(`Alle ${hourStr.slice(2)} Stunden zur Minute ${minStr.padStart(2, '0')}`);
  } else if (/^\d+$/.test(minStr) && /^\d+$/.test(hourStr)) {
    parts.push(`Um ${hourStr.padStart(2, '0')}:${minStr.padStart(2, '0')} Uhr`);
  } else {
    parts.push(`Minute ${minStr}, Stunde ${hourStr}`);
  }

  if (domStr !== '*') {
    parts.push(`am Tag ${domStr} des Monats`);
  }

  if (monthStr !== '*') {
    const names = [...parsed.months]
      .sort((a, b) => a - b)
      .map((m) => MONTH_LABELS_DE[m] ?? String(m));
    parts.push(`im ${names.join(', ')}`);
  }

  if (dowStr !== '*') {
    const names = [...parsed.dows]
      .sort((a, b) => a - b)
      .map((d) => DOW_LABELS_DE[d] ?? String(d));
    parts.push(`am ${names.join(', ')}`);
  }

  return parts.join(' ');
}

export function parseCronExpression(
  expression: string,
  count = 5,
  fromDate: Date = new Date(),
): CronParseResult {
  const trimmed = expression.trim();
  if (!trimmed) {
    return { valid: false, error: 'Bitte einen Cron-Ausdruck eingeben.', nextRuns: [] };
  }

  const normalized = ALIASES[trimmed.toLowerCase()] ?? trimmed;
  const fields = normalized.split(/\s+/);
  if (fields.length !== 5) {
    return {
      valid: false,
      error: `Erwartet genau 5 Felder (Minute Stunde Tag Monat Wochentag), erhalten: ${fields.length}.`,
      nextRuns: [],
    };
  }

  const [minStr, hourStr, domStr, monthStr, dowStr] = fields as [
    string,
    string,
    string,
    string,
    string,
  ];

  const minRes = parseField(minStr, 0, 59, 'Minute');
  if ('error' in minRes) return { valid: false, error: minRes.error, nextRuns: [] };

  const hourRes = parseField(hourStr, 0, 23, 'Stunde');
  if ('error' in hourRes) return { valid: false, error: hourRes.error, nextRuns: [] };

  const domRes = parseField(domStr, 1, 31, 'Tag im Monat');
  if ('error' in domRes) return { valid: false, error: domRes.error, nextRuns: [] };

  const monthRes = parseField(monthStr, 1, 12, 'Monat', MONTH_NAMES);
  if ('error' in monthRes) return { valid: false, error: monthRes.error, nextRuns: [] };

  const dowRes = parseField(dowStr, 0, 6, 'Wochentag', DOW_NAMES, true);
  if ('error' in dowRes) return { valid: false, error: dowRes.error, nextRuns: [] };

  const nextRuns: Date[] = [];
  const cursor = new Date(fromDate.getTime());
  cursor.setSeconds(0, 0);
  cursor.setMinutes(cursor.getMinutes() + 1);

  // Search up to 4 years ahead (covers leap years like Feb 29)
  const maxYear = cursor.getFullYear() + 4;
  let guard = 0;

  while (nextRuns.length < count && cursor.getFullYear() <= maxYear && guard < 600000) {
    guard++;
    const month = cursor.getMonth() + 1;
    if (!monthRes.values.has(month)) {
      cursor.setMonth(cursor.getMonth() + 1, 1);
      cursor.setHours(0, 0, 0, 0);
      continue;
    }

    const dom = cursor.getDate();
    const dow = cursor.getDay();
    const dayMatches =
      domRes.isWildcard && dowRes.isWildcard
        ? true
        : domRes.isWildcard
          ? dowRes.values.has(dow)
          : dowRes.isWildcard
            ? domRes.values.has(dom)
            : domRes.values.has(dom) || dowRes.values.has(dow);

    if (!dayMatches) {
      cursor.setDate(cursor.getDate() + 1);
      cursor.setHours(0, 0, 0, 0);
      continue;
    }

    const hour = cursor.getHours();
    if (!hourRes.values.has(hour)) {
      cursor.setHours(hour + 1, 0, 0, 0);
      continue;
    }

    const minute = cursor.getMinutes();
    if (!minRes.values.has(minute)) {
      cursor.setMinutes(minute + 1, 0, 0);
      continue;
    }

    nextRuns.push(new Date(cursor.getTime()));
    cursor.setMinutes(cursor.getMinutes() + 1, 0, 0);
  }

  return {
    valid: true,
    normalizedExpression: normalized,
    description: describeCron(minStr, hourStr, domStr, monthStr, dowStr, {
      minutes: minRes.values,
      hours: hourRes.values,
      months: monthRes.values,
      dows: dowRes.values,
    }),
    nextRuns,
  };
}
