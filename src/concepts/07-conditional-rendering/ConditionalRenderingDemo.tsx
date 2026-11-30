import { useState } from 'react';
import { ConceptPage, CodeBlock, Note, QAList, Section } from '../../components/ConceptPage';

type Status = 'idle' | 'loading' | 'success' | 'error';

interface Request {
  id: number;
  status: Status;
  message: string;
}

/**
 * CONCEPT 7 - CONDITIONAL RENDERING.
 *
 * There is no if directive. JSX is JavaScript, so you use JavaScript: an early
 * return, a ternary, or && - whichever reads best for the case at hand.
 */
export default function ConditionalRenderingDemo() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [showDetails, setShowDetails] = useState(true);
  const [notifications, setNotifications] = useState(3);
  const [requests] = useState<Request[]>([
    { id: 1, status: 'success', message: 'Profile loaded' },
    { id: 2, status: 'error', message: 'Avatar could not be uploaded' },
    { id: 3, status: 'loading', message: 'Syncing settings' },
    { id: 4, status: 'idle', message: 'Waiting for you' },
  ]);

  return (
    <ConceptPage
      number={7}
      title="Conditional Rendering"
      lead="Show or hide parts of the UI using plain JavaScript - if, the ternary operator, and &&. React has no template directives because the template is JavaScript."
      whyItMatters={
        <>
          <p>
            Almost every screen has states: loading, empty, error, populated, logged in, logged out. If
            you cannot branch cheaply inside your markup, you end up building that logic with CSS{' '}
            <code className="inline">display: none</code> or with several near-duplicate components.
          </p>
          <p>
            Conditional rendering is also how you avoid work: a component that is not rendered is not
            mounted, so its effects do not run and its data is not fetched. That is different from hiding
            something with CSS, and the difference matters.
          </p>
        </>
      }
      interview={
        <QAList
          items={[
            'Three tools: early return (best for whole-page states), ternary (two branches), and && (render or nothing).',
            'Rendering nothing is `null` (or false). React renders neither.',
            'The && gotcha: {count && <List />} renders the number 0 when count is 0, because 0 is falsy but still a value React will render. Use count > 0 && ... or a ternary.',
            'Conditional rendering mounts and unmounts. Hidden-with-CSS keeps the component alive, so its state, timers and subscriptions survive. Choose deliberately.',
            'Do not nest ternaries more than one level - extract a component or a lookup map instead.',
            'An empty state is a real state. Designs usually forget it; interviewers notice when you do not.',
          ]}
        />
      }
    >
      <Section title="1. Early return - for whole-page states">
        <div className="row" style={{ marginBottom: '.6rem' }}>
          <button className="primary" onClick={() => setLoggedIn((value) => !value)}>
            {loggedIn ? 'Log out' : 'Log in'}
          </button>
        </div>
        {loggedIn ? (
          <Dashboard onLogout={() => setLoggedIn(false)} />
        ) : (
          <LoginPrompt onLogin={() => setLoggedIn(true)} />
        )}
      </Section>

      <Section title="2. Ternary - two branches">
        <div className="row" style={{ marginBottom: '.6rem' }}>
          <button onClick={() => setShowDetails((value) => !value)}>
            {showDetails ? 'Hide' : 'Show'} details
          </button>
        </div>
        {showDetails ? (
          <p className="muted">These details exist in the DOM only while showDetails is true.</p>
        ) : (
          <p className="muted">Nothing to see. The branch above is simply not rendered.</p>
        )}
      </Section>

      <Section title="3. && - render or nothing">
        <div className="row" style={{ marginBottom: '.6rem' }}>
          <button onClick={() => setNotifications((value) => Math.max(0, value - 1))}>
            Clear one
          </button>
          <button onClick={() => setNotifications(3)}>Reset</button>
          <span className="badge badge--react">{notifications} notifications</span>
        </div>

        {notifications > 0 && (
          <p className="note">You have {notifications} unread notifications.</p>
        )}

        <CodeBlock
          label="The gotcha"
          code={`// BUG: when notifications is 0, this renders the character "0"
{notifications && <Badge count={notifications} />}

// FIX 1: make the left side a real boolean
{notifications > 0 && <Badge count={notifications} />}

// FIX 2: use a ternary with null
{notifications ? <Badge count={notifications} /> : null}`}
        />
        <Note variant="warn">
          It happens because <code className="inline">0 &amp;&amp; x</code> evaluates to{' '}
          <code className="inline">0</code>, and React happily renders the number zero.
        </Note>
      </Section>

      <Section title="4. Mapping a status to a view">
        <p className="muted">
          When there are more than two branches, a lookup object beats a nested ternary:
        </p>
        <CodeBlock
          code={`const STATUS_VIEW: Record<Status, ReactNode> = {
  idle:    <p>Waiting for you.</p>,
  loading: <p>Loading...</p>,
  success: <p className="ok">Done.</p>,
  error:   <p className="error">Something went wrong.</p>,
};

return <div>{STATUS_VIEW[status]}</div>;`}
        />

        <ul className="tight" style={{ marginTop: '.6rem' }}>
          {requests.map((request) => (
            <li key={request.id}>
              {request.message} - <StatusBadge status={request.status} />
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Rendered vs hidden">
        <table className="grid">
          <thead>
            <tr>
              <th>Technique</th>
              <th>Component state</th>
              <th>Effects / data</th>
              <th>Use when</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="mono">{'{open && <Panel />}'}</td>
              <td>lost when hidden</td>
              <td>not running</td>
              <td>the content does not need to survive</td>
            </tr>
            <tr>
              <td className="mono">{'<Panel hidden={!open} />'}</td>
              <td>kept</td>
              <td>still running</td>
              <td>you must preserve scroll, form input or a connection</td>
            </tr>
            <tr>
              <td className="mono">{'style={{ display: open ? "block" : "none" }}'}</td>
              <td>kept</td>
              <td>still running</td>
              <td>toggling very frequently</td>
            </tr>
          </tbody>
        </table>
      </Section>
    </ConceptPage>
  );
}

/** An early return, in its natural habitat. */
function Dashboard({ onLogout }: { onLogout: () => void }) {
  return (
    <div className="panel panel--soft" style={{ margin: 0 }}>
      <span className="badge badge--ok">signed in</span>
      <p style={{ margin: '.5rem 0' }}>Welcome back. This whole block is a different component.</p>
      <button onClick={onLogout}>Log out</button>
    </div>
  );
}

function LoginPrompt({ onLogin }: { onLogin: () => void }) {
  return (
    <div className="panel panel--soft" style={{ margin: 0 }}>
      <span className="badge badge--muted">signed out</span>
      <p style={{ margin: '.5rem 0' }}>You are not signed in, so the dashboard is not rendered at all.</p>
      <button className="primary" onClick={onLogin}>
        Log in
      </button>
    </div>
  );
}

function StatusBadge({ status }: { status: Status }) {
  const tone = status === 'success' ? 'ok' : status === 'error' ? 'warn' : 'muted';
  return <span className={`badge badge--${tone}`}>{status}</span>;
}
