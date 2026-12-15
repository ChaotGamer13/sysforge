import type { ReactNode } from 'react';

interface ToolSectionProps {
  title: string;
  right?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function ToolSection({ title, right, children, className = '' }: ToolSectionProps) {
  return (
    <div className={`sf-result-zone ${className}`}>
      <div className="flex items-center justify-between gap-2 border-b border-[var(--sf-border)] bg-[var(--sf-surface-2)] px-3 py-1.5">
        <span className="text-xs font-semibold text-[var(--sf-text)]">{title}</span>
        {right ? <div className="flex items-center gap-2">{right}</div> : null}
      </div>
      {children}
    </div>
  );
}
