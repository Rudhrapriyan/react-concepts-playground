import type { ReactNode } from 'react';

/**
 * Shared building blocks for the concept pages.
 *
 * Keeping the page chrome here means each concept file is only the interesting
 * part: the live demo and the explanation. It is also a small demonstration of
 * composition - the React way of reusing UI.
 */

interface ConceptPageProps {
  number: number;
  title: string;
  lead: string;
  /** The live, interactive part. */
  children: ReactNode;
  /** Why the concept exists - what breaks without it. */
  whyItMatters: ReactNode;
  /** A short "say this in an interview" takeaway. */
  interview?: ReactNode;
}

export function ConceptPage({ number, title, lead, children, whyItMatters, interview }: ConceptPageProps) {
  return (
    <article>
      <header className="page-head">
        <h1>
          <span className="badge badge--react">{number}</span>
          {title}
        </h1>
        <p className="lead">{lead}</p>
      </header>

      {children}

      <section className="panel panel--why">
        <h2>Why it matters</h2>
        <div className="muted">{whyItMatters}</div>
      </section>

      {interview ? (
        <section className="panel panel--interview">
          <h2>In an interview</h2>
          {interview}
        </section>
      ) : null}
    </article>
  );
}

/** A titled block inside a page. */
export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="panel">
      <h2>{title}</h2>
      {children}
    </section>
  );
}

/** A pre-formatted code sample. */
export function CodeBlock({ code, label }: { code: string; label?: string }) {
  return (
    <>
      {label ? <p className="code-label">{label}</p> : null}
      <pre className="code">{code}</pre>
    </>
  );
}

/** A coloured callout. */
export function Note({ children, variant }: { children: ReactNode; variant?: 'info' | 'warn' | 'ok' }) {
  const className =
    variant === 'warn' ? 'note note--warn' : variant === 'ok' ? 'note note--ok' : 'note';
  return <div className={className}>{children}</div>;
}

/** A bullet list used in the "in an interview" sections. */
export function QAList({ items }: { items: readonly string[] }) {
  return (
    <ul className="tight">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}
