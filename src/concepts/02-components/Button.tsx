import type { ReactNode } from 'react';

/**
 * CONCEPT 2b - a reusable component.
 *
 * Three things to notice, because they are the whole idea:
 *
 *  1. It is a function whose name starts with a capital letter. That capital is
 *     how JSX tells <Button /> (your component) apart from <button> (a real HTML
 *     tag).
 *  2. It receives everything it needs through props, typed here with an
 *     interface. It does not reach out and grab data from anywhere.
 *  3. It renders based on those props - so the same component can look like a
 *     primary button or a quiet one without any branching at the call site.
 */

interface ButtonProps {
  children: ReactNode;
  variant?: 'primary' | 'ghost' | 'danger';
  disabled?: boolean;
  onClick?: () => void;
}

export function Button({ children, variant = 'ghost', disabled, onClick }: ButtonProps) {
  return (
    <button className={variant} disabled={disabled} onClick={onClick} type="button">
      {children}
    </button>
  );
}

/** A second small component, so the page can show composition. */
export function Badge({ children, tone = 'react' }: { children: ReactNode; tone?: 'react' | 'ok' | 'warn' }) {
  return <span className={`badge badge--${tone}`}>{children}</span>;
}
