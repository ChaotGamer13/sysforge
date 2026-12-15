import { useState } from 'react';
import yaml from 'js-yaml';
import { ArrowRightLeft, CheckCircle2, Minimize2, Sparkles, Trash2 } from 'lucide-react';
import { CopyButton } from '../../components/CopyButton';

type FormatKind = 'json' | 'yaml';

const SAMPLE_JSON = `{
  "service": "sysforge",
  "offline": true,
  "ports": [80, 443],
  "logging": {
    "level": "info",
    "persistInputs": false
  }
}`;

export function JsonYamlTool() {
  const [mode, setMode] = useState<FormatKind>('json');
  const [indent, setIndent] = useState<2 | 4>(2);
  const [input, setInput] = useState(SAMPLE_JSON);
  const [status, setStatus] = useState<{ type: 'ok' | 'error'; message: string } | null>(null);

  const parseCurrent = (): unknown => {
    if (mode === 'json') {
      return JSON.parse(input);
    }
    return yaml.load(input);
  };

  const handleValidate = () => {
    try {
      parseCurrent();
      setStatus({ type: 'ok', message: `Gültiges ${mode.toUpperCase()}-Dokument.` });
    } catch (err) {
      setStatus({
        type: 'error',
        message: err instanceof Error ? err.message : 'Ungültige Syntax.',
      });
    }
  };

  const handlePretty = () => {
    try {
      const parsed = parseCurrent();
      if (mode === 'json') {
        setInput(JSON.stringify(parsed, null, indent));
      } else {
        setInput(yaml.dump(parsed, { indent, lineWidth: 100, noRefs: true }));
      }
      setStatus({ type: 'ok', message: `${mode.toUpperCase()} erfolgreich formatiert.` });
    } catch (err) {
      setStatus({
        type: 'error',
        message: err instanceof Error ? err.message : 'Fehler beim Formatieren.',
      });
    }
  };

  const handleMinify = () => {
    try {
      const parsed = parseCurrent();
      setMode('json');
      setInput(JSON.stringify(parsed));
      setStatus({ type: 'ok', message: 'Als kompaktes JSON minimiert.' });
    } catch (err) {
      setStatus({
        type: 'error',
        message: err instanceof Error ? err.message : 'Fehler beim Minimieren.',
      });
    }
  };

  const handleConvert = () => {
    try {
      const parsed = parseCurrent();
      if (mode === 'json') {
        const dumped = yaml.dump(parsed, { indent, lineWidth: 100, noRefs: true });
        setMode('yaml');
        setInput(dumped);
        setStatus({ type: 'ok', message: 'Von JSON nach YAML konvertiert.' });
      } else {
        const formatted = JSON.stringify(parsed, null, indent);
        setMode('json');
        setInput(formatted);
        setStatus({ type: 'ok', message: 'Von YAML nach JSON konvertiert.' });
      }
    } catch (err) {
      setStatus({
        type: 'error',
        message: err instanceof Error ? err.message : 'Konvertierung fehlgeschlagen.',
      });
    }
  };

  return (
    <div className="space-y-4">
      <div className="sf-card flex flex-wrap items-center justify-between gap-3 p-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-[6px] border border-[var(--sf-border)] bg-[var(--sf-bg)] p-0.5">
            {(['json', 'yaml'] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => {
                  setMode(k);
                  setStatus(null);
                }}
                className={`rounded-[5px] px-2.5 py-1 text-xs font-medium uppercase cursor-pointer ${
                  mode === k
                    ? 'bg-[var(--sf-accent)] text-white'
                    : 'text-[var(--sf-text-muted)] hover:text-[var(--sf-text)]'
                }`}
              >
                {k}
              </button>
            ))}
          </div>

          <select
            value={indent}
            onChange={(e) => setIndent(Number(e.target.value) as 2 | 4)}
            className="sf-input py-1 text-xs"
            title="Einrückung"
          >
            <option value={2}>2 Leerzeichen</option>
            <option value={4}>4 Leerzeichen</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button type="button" onClick={handleValidate} className="sf-btn">
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>Prüfen</span>
          </button>
          <button type="button" onClick={handlePretty} className="sf-btn sf-btn-primary">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Pretty-Print</span>
          </button>
          <button type="button" onClick={handleMinify} className="sf-btn">
            <Minimize2 className="h-3.5 w-3.5" />
            <span>Minify JSON</span>
          </button>
          <button type="button" onClick={handleConvert} className="sf-btn">
            <ArrowRightLeft className="h-3.5 w-3.5" />
            <span>Zu {mode === 'json' ? 'YAML' : 'JSON'}</span>
          </button>
          <CopyButton value={input} />
          <button
            type="button"
            onClick={() => {
              setInput('');
              setStatus(null);
            }}
            className="sf-btn"
            title="Eingabe leeren"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {status && (
        <div
          className="rounded-[8px] border px-3.5 py-2.5 font-mono text-xs"
          style={{
            borderColor:
              status.type === 'ok'
                ? 'color-mix(in srgb, var(--sf-success) 40%, transparent)'
                : 'color-mix(in srgb, var(--sf-danger) 40%, transparent)',
            backgroundColor:
              status.type === 'ok' ? 'var(--sf-success-soft)' : 'var(--sf-danger-soft)',
            color: status.type === 'ok' ? 'var(--sf-success)' : 'var(--sf-danger)',
          }}
        >
          {status.message}
        </div>
      )}

      <div className="sf-card p-3">
        <textarea
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            if (status) setStatus(null);
          }}
          rows={16}
          spellCheck={false}
          placeholder={mode === 'json' ? '{ "key": "value" }' : 'key: value'}
          className="w-full resize-y rounded-[6px] border border-[var(--sf-border)] bg-[var(--sf-bg)] p-3 font-mono text-xs leading-relaxed text-[var(--sf-text)] focus:border-[var(--sf-accent)] focus:outline-none"
        />
      </div>
    </div>
  );
}
