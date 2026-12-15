interface ErrorBannerProps {
  message: string;
  className?: string;
}

export function ErrorBanner({ message, className = '' }: ErrorBannerProps) {
  return (
    <div
      role="alert"
      className={`rounded-[0.375rem] border border-[var(--sf-danger)]/40 bg-[var(--sf-danger-soft)] px-3 py-2 text-xs text-[var(--sf-danger)] ${className}`}
    >
      {message}
    </div>
  );
}
