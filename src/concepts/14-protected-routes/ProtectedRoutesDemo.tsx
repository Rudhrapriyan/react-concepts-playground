import { Link, useLocation } from 'react-router-dom';
import { ConceptPage, CodeBlock, Note, QAList, Section } from '../../components/ConceptPage';
import { useAuth } from '../../context/AuthContext';

interface RedirectState {
  from?: string;
}

/**
 * CONCEPT 14 - PROTECTED ROUTES.
 *
 * "Protected" is not a router feature. It is a component that decides whether to
 * render its children or send the user elsewhere - see components/ProtectedRoute.tsx.
 */
export default function ProtectedRoutesDemo() {
  const auth = useAuth();
  const location = useLocation();
  const state = location.state as RedirectState | null;

  return (
    <ConceptPage
      number={14}
      title="Protected Routes"
      lead="Restrict pages based on authentication or role. The pattern is a wrapper component that checks the condition and either renders the route or redirects."
      whyItMatters={
        <>
          <p>
            Without a guard, every page has to remember to check whether the user is allowed in. One
            forgotten check and a screen is exposed. A protected route moves that decision to the route
            table, where it sits next to the page it protects and cannot be forgotten.
          </p>
          <p>
            The redirect-with-remembering detail matters too: if you bounce a user to the login page, they
            should land back where they were trying to go, not on the home page.
          </p>
        </>
      }
      interview={
        <QAList
          items={[
            'Client-side route protection is a UX feature, not security. Anyone can call your API directly, so the server must enforce authorisation too. Say this in an interview - it is the point people miss.',
            'The pattern is a wrapper component that renders <Outlet /> when allowed and <Navigate /> when not. Used as a layout route, one guard can cover a whole group of routes.',
            'Redirect with replace so the blocked URL does not sit in history, and pass state.from so you can send the user back after login.',
            'For roles, check inside the same guard (or add a second guard) - for example an <AdminRoute /> that also requires role === "admin".',
            'React Router v6.4+ also supports a `loader` that runs before the route renders, which is a good place for server-side-style permission checks.',
            'Hiding a button is not protection. Hiding the route is not protection. Both are convenience; only the server is a boundary.',
          ]}
        />
      }
    >
      <Section title="Try it">
        <p className="muted">
          <code className="inline">/admin</code> is wrapped in a guard. Follow the link while signed out,
          then sign in and try again.
        </p>

        <dl className="kv" style={{ marginBottom: '.6rem' }}>
          <dt>signed in as</dt>
          <dd className="mono">{auth.user ?? '(nobody)'}</dd>
          <dt>guard verdict</dt>
          <dd>
            <span className={`badge badge--${auth.isAuthenticated ? 'ok' : 'warn'}`}>
              {auth.isAuthenticated ? 'allowed through' : 'will redirect'}
            </span>
          </dd>
        </dl>

        {state?.from ? (
          <Note variant="warn">
            You were redirected here from <code className="inline">{state.from}</code>. Sign in, then
            follow the link again to land on it.
          </Note>
        ) : null}

        <div className="row">
          {auth.isAuthenticated ? (
            <button onClick={auth.logout}>Sign out</button>
          ) : (
            <button className="primary" onClick={() => auth.login('Vishnu')}>
              Sign in as Vishnu
            </button>
          )}
          <Link className="pill" to="/admin">
            Go to the protected /admin page &rarr;
          </Link>
        </div>
      </Section>

      <Section title="The guard">
        <CodeBlock
          code={`// components/ProtectedRoute.tsx
export function ProtectedRoute() {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    // replace: keep the blocked URL out of history
    // state:   remember where they were going
    return <Navigate to="/protected-routes" replace state={{ from: location.pathname }} />;
  }

  return <Outlet />;   // allowed - render the child route
}`}
        />
        <CodeBlock
          label="And in the route table, one guard covers a whole group"
          code={`{
  element: <ProtectedRoute />,          // no path: it is a layout route
  children: [
    { path: 'admin', element: <AdminPage /> },
    // { path: 'settings', element: <SettingsPage /> },  <- also protected
  ],
}`}
        />
      </Section>

      <Section title="Role-based access">
        <CodeBlock
          code={`// A second guard for admin-only pages
export function AdminRoute() {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (user?.role !== 'admin') return <Navigate to="/forbidden" replace />;

  return <Outlet />;
}`}
        />
        <Note variant="warn">
          <strong>Remember:</strong> this only stops a user from <em>seeing</em> a page. The API behind it
          must check the same permission, because anyone can call it with a script.
        </Note>
      </Section>
    </ConceptPage>
  );
}
