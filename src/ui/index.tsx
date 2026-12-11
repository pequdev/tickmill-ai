// src/ui/index.tsx: the prototype's components. One dialog for every modal moment (ARIA Authoring Practices: focus
// moves in, is trapped, Escape closes when closing is safe, focus returns on close). Every message the assistant
// writes is labelled as the assistant's, visually and in its accessible name (AI Act Art. 50(1)). The risk warning
// is never inside the assistant's voice and never smaller than body text.
import { type KeyboardEvent, type ReactNode, useEffect, useId, useRef } from 'react';

import { useApp } from '../app';

export type Tone = 'default' | 'success' | 'warning' | 'error' | 'info';

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function Dialog({
  title,
  role = 'dialog',
  onClose,
  children,
  labelledBy,
}: {
  title: ReactNode;
  role?: 'dialog' | 'alertdialog';
  /** Escape and the close button call it; omit for a dialog that needs a choice. */
  onClose?: () => void;
  children: ReactNode;
  labelledBy?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const own = useId();
  const titleId = labelledBy ?? `${own}-title`;
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const node = ref.current;
    const first = node?.querySelector<HTMLElement>(FOCUSABLE);
    // An alert dialog starts on its message (the heading); a dialog on its first control.
    if (role === 'alertdialog') node?.querySelector<HTMLElement>('h2')?.focus();
    else first?.focus();
    return () => {
      if (opener?.isConnected) opener.focus();
      else node?.closest('.tm')?.querySelector<HTMLElement>('.tm-screen-title')?.focus();
    };
  }, [role]);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape' && onClose) {
      e.stopPropagation();
      onClose();
      return;
    }
    if (e.key !== 'Tab' || !ref.current) return;
    const items = [...ref.current.querySelectorAll<HTMLElement>(FOCUSABLE)];
    const first = items[0];
    const last = items[items.length - 1];
    if (!first || !last) return;
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const inner = (
    <>
      <h2 id={titleId} className="tm-dialog-title" tabIndex={-1}>
        {title}
      </h2>
      {children}
    </>
  );

  return (
    <div className="tm-overlay">
      {role === 'alertdialog' ? (
        <div
          ref={ref}
          className="tm-dialog"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby={titleId}
          onKeyDown={onKeyDown}
        >
          {inner}
        </div>
      ) : (
        // Not a native <dialog>: showModal() would make the whole host page inert; this one is modal to the phone, with its own focus trap
        <div
          ref={ref}
          className="tm-dialog"
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          onKeyDown={onKeyDown}
        >
          {inner}
        </div>
      )}
    </div>
  );
}

export function Card({
  title,
  tone = 'default',
  children,
  level = 3,
}: {
  title?: ReactNode;
  tone?: Tone;
  children: ReactNode;
  level?: 3 | 4;
}) {
  const H = level === 3 ? 'h3' : 'h4';
  return (
    <section className={`tm-card tm-tone-${tone}`}>
      {title ? <H className="tm-card-title">{title}</H> : null}
      {children}
    </section>
  );
}

export function Rows({ items }: { items: [string, ReactNode, Tone?][] }) {
  return (
    <dl className="tm-rows">
      {items.map(([k, v, tone]) => (
        <div className="tm-row" key={k}>
          <dt>{k}</dt>
          <dd className={tone ? `tm-text-${tone}` : undefined}>{v}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Button({
  kind = 'ghost',
  children,
  onClick,
  big = false,
  disabled = false,
  describedBy,
}: {
  kind?: 'primary' | 'outline' | 'ghost' | 'danger';
  children: ReactNode;
  onClick?: () => void;
  /** 44 px: Pause and Revoke. */
  big?: boolean;
  disabled?: boolean;
  describedBy?: string;
}) {
  return (
    <button
      type="button"
      className={`tm-button tm-button-${kind}${big ? ' tm-big' : ''}`}
      onClick={onClick}
      disabled={disabled}
      aria-describedby={describedBy}
    >
      {children}
    </button>
  );
}

export function Pair({ children }: { children: ReactNode }) {
  return <div className="tm-pair">{children}</div>;
}

/** The assistant's own words, marked as AI output. */
export function Voice({ children }: { children: ReactNode }) {
  const { t } = useApp();
  return (
    // biome-ignore lint/a11y/useSemanticElements: a named group, not a form fieldset: it carries the AI label
    <div className="tm-voice" role="group" aria-label={t.aiLabel}>
      <span className="tm-ai" aria-hidden="true">
        {t.ai}
      </span>
      <p>{children}</p>
    </div>
  );
}

export function Against({ children }: { children: ReactNode }) {
  const { t } = useApp();
  return (
    // biome-ignore lint/a11y/useSemanticElements: a named group, not a form fieldset: it carries the AI label
    <div className="tm-against" role="group" aria-label={t.aiLabel}>
      <span className="tm-ai" aria-hidden="true">
        {t.ai}
      </span>
      <p>
        <strong>{t.againstLabel}</strong> {children}
      </p>
    </div>
  );
}

export function RiskWarning({ full = false }: { full?: boolean }) {
  const { t } = useApp();
  const pct = 74;
  return <p className="tm-warning">{full ? t.warningFull(pct) : t.warningShort(pct)}</p>;
}

export function Meter({
  value,
  max,
  tone,
  label,
  text,
}: {
  value: number;
  max: number;
  tone: Tone;
  label: string;
  text: string;
}) {
  return (
    // biome-ignore lint/a11y/useSemanticElements: native <meter> drops aria-valuetext in some screen readers; the value text is what a trader needs
    <div
      className="tm-meter"
      role="meter"
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuetext={text}
    >
      <span className={`tm-fill-${tone}`} style={{ width: `${Math.min(100, (value / max) * 100)}%` }} />
    </div>
  );
}

export function Status({ tone, children }: { tone: Tone; children: ReactNode }) {
  return (
    <span className="tm-status">
      <span className={`tm-dot tm-fill-${tone}`} aria-hidden="true" />
      {children}
    </span>
  );
}

/** A radio group from native inputs (APG radio group: arrows move and select, one Tab stop). */
export function Choice<V extends string>({
  legend,
  name,
  value,
  options,
  onChange,
  error,
}: {
  legend: ReactNode;
  name: string;
  value: V | null;
  options: { value: V; label: ReactNode; hint?: ReactNode; disabled?: boolean }[];
  onChange: (v: V) => void;
  error?: string | null;
}) {
  const id = useId();
  return (
    <fieldset className="tm-choice" aria-describedby={error ? `${id}-error` : undefined}>
      <legend>{legend}</legend>
      {options.map((o) => (
        <label key={o.value} className={`tm-option${o.disabled ? ' tm-option-off' : ''}`}>
          <input
            type="radio"
            name={`${name}-${id}`}
            value={o.value}
            checked={value === o.value}
            disabled={o.disabled}
            onChange={() => onChange(o.value)}
          />
          <span>
            <span className="tm-option-label">{o.label}</span>
            {o.hint ? <span className="tm-option-hint">{o.hint}</span> : null}
          </span>
        </label>
      ))}
      {error ? (
        <p id={`${id}-error`} className="tm-error" role="alert">
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}
