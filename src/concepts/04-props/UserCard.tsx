import type { ReactNode } from 'react';

/**
 * CONCEPT 4b - a component that receives props.
 *
 * Two forms of typing you will see in real code:
 *   - an interface + destructuring (what this file uses), or
 *   - an inline type on the parameter.
 *
 * A prop marked with `?` is optional, and a default value is written the normal
 * JavaScript way - as a default parameter. React does not need anything special.
 */

export interface User {
  id: number;
  name: string;
  role: string;
  active: boolean;
}

interface UserCardProps {
  user: User;
  /** Optional - falls back to a plain button look. */
  onToggle?: (id: number) => void;
  /** Anything between the tags arrives here. */
  children?: ReactNode;
}

export function UserCard({ user, onToggle, children }: UserCardProps) {
  return (
    <div className="panel panel--soft" style={{ margin: 0 }}>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <strong>{user.name}</strong>
        <span className={`badge badge--${user.active ? 'ok' : 'muted'}`}>
          {user.active ? 'active' : 'inactive'}
        </span>
      </div>
      <p className="muted" style={{ margin: '.25rem 0 .6rem', fontSize: '.85rem' }}>
        {user.role} &middot; id {user.id}
      </p>

      {/* children is just another prop - it is how composition works. */}
      {children}

      {onToggle ? (
        <button onClick={() => onToggle(user.id)} style={{ marginTop: '.6rem' }}>
          {user.active ? 'Deactivate' : 'Activate'}
        </button>
      ) : null}
    </div>
  );
}

/** A component with a default prop value. */
export function Tag({ label, tone = 'muted' }: { label: string; tone?: 'muted' | 'ok' | 'react' }) {
  return <span className={`badge badge--${tone}`}>{label}</span>;
}
