import { useAuth } from '../../context/AuthContext';

/**
 * CONCEPT 14c - the protected page itself.
 *
 * Notice what is NOT here: no permission check. That decision was made before
 * this component was ever rendered, by the guard on its route.
 */
export default function AdminPage() {
  const auth = useAuth();

  return (
    <article>
      <h1>
        <span className="badge badge--ok">allowed</span> Admin area
      </h1>
      <p className="lead">
        You only see this because the guard let you through. This component does no checking of its own.
      </p>

      <div className="panel" style={{ borderLeft: '4px solid var(--ok)' }}>
        <dl className="kv">
          <dt>signed in as</dt>
          <dd className="mono">{auth.user}</dd>
          <dt>route</dt>
          <dd className="mono">/admin</dd>
          <dt>guard</dt>
          <dd className="mono">canActivate -&gt; ProtectedRoute</dd>
        </dl>
        <p className="muted" style={{ marginTop: '.6rem', fontSize: '.88rem' }}>
          Sign out on the Protected Routes page and then reload this URL - you will be redirected instead
          of seeing this screen.
        </p>
      </div>
    </article>
  );
}
