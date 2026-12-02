'use client';

type SwitchProps = { checked: boolean; onChange: (checked: boolean) => void; label: string };

export function Switch({ checked, onChange, label }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className="inline-flex min-h-11 min-w-14 shrink-0 items-center justify-center"
    >
      <span
        className={`relative inline-flex h-7 w-12 items-center rounded-full border-2 border-ink transition-colors ${checked ? 'bg-ink' : 'bg-card'}`}
        aria-hidden="true"
      >
        <span
          className={`inline-block size-5 rounded-full transition-transform ${checked ? 'translate-x-5 bg-paper' : 'translate-x-0.5 bg-ink'}`}
        />
      </span>
    </button>
  );
}
