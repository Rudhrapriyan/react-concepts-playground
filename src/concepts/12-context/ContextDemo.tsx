import { ConceptPage, CodeBlock, Note, QAList, Section } from '../../components/ConceptPage';
import { useAuth } from '../../context/AuthContext';
import { ThemeProvider, useTheme } from './ThemeContext';
import type { Theme } from './ThemeContext';

/**
 * CONCEPT 12 - CONTEXT API.
 *
 * Context lets a value be provided once and read anywhere below it, without
 * threading props through every intermediate component.
 *
 * This page uses TWO contexts: the app-wide auth one, and a theme one created
 * right here.
 */
export default function ContextDemo() {
  const auth = useAuth();

  return (
    <ConceptPage
      number={12}
      title="Context API"
      lead="Share data across the tree without passing props through every level. It is React's built-in answer to prop-drilling - not a replacement for state management."
      whyItMatters={
        <>
          <p>
            Imagine the theme, the current user and the language all living at the top of the app. With
            props, every component in between has to accept them and forward them, even though it does not
            use them. That is prop-drilling: your component APIs get polluted by things that have nothing
            to do with them.
          </p>
          <p>
            Context removes the middle men. The value is provided once and any descendant reads it
            directly. That keeps component props about the component, and it makes it trivial to swap the
            value in tests - wrap the tree in a different provider.
          </p>
        </>
      }
      interview={
        <QAList
          items={[
            'Context solves prop-drilling, not state management. It is a transport mechanism: you still need somewhere to hold the state (useState, useReducer, a store).',
            'Every consumer re-renders when the context VALUE changes. So memoise the value with useMemo, or you hand out a new object on every render and re-render everyone.',
            'Context is not a performance optimisation. Splitting one big context into several small ones is the usual fix when consumers re-render too often.',
            'Always export a custom hook rather than the raw context object. It gives one place to validate the provider exists and one place to change later.',
            'The default value in createContext is what consumers get with no provider above them. Passing null and throwing in the hook is the common pattern - it fails loudly instead of silently.',
            'Do not use context for state that only one component needs, and do not use it as a global event bus. If two sibling components need to share, lift the state up first.',
          ]}
        />
      }
    >
      <Section title="Context 1 - the app-wide auth context">
        <p className="muted">
          <code className="inline">AuthProvider</code> wraps the whole app in{' '}
          <code className="inline">main.tsx</code>. This page reads it with one hook call - no props
          involved, and the same value is available on the Protected Routes page.
        </p>

        <dl className="kv">
          <dt>user</dt>
          <dd className="mono">{auth.user ?? '(not signed in)'}</dd>
          <dt>isAuthenticated</dt>
          <dd>
            <span className={`badge badge--${auth.isAuthenticated ? 'ok' : 'muted'}`}>
              {String(auth.isAuthenticated)}
            </span>
          </dd>
        </dl>

        <div className="row" style={{ marginTop: '.6rem' }}>
          {auth.isAuthenticated ? (
            <button onClick={auth.logout}>Log out</button>
          ) : (
            <button className="primary" onClick={() => auth.login('Vishnu')}>
              Log in as Vishnu
            </button>
          )}
          <span className="muted" style={{ fontSize: '.85rem' }}>
            The Protected Routes page reacts to this too.
          </span>
        </div>
      </Section>

      <Section title="Context 2 - a theme, provided locally">
        <p className="muted">
          <code className="inline">ThemeProvider</code> wraps only this section. The deeply nested
          component below reads the theme with <code className="inline">useTheme()</code> - no props are
          passed through the two components in between.
        </p>

        <ThemeProvider>
          <ThemeControls />
          <MiddleLayer />
        </ThemeProvider>
      </Section>

      <Section title="The pattern">
        <CodeBlock
          label="1. Create the context (with a null default)"
          code={`interface ThemeContextValue { theme: Theme; toggle: () => void; }
const ThemeContext = createContext<ThemeContextValue | null>(null);`}
        />
        <CodeBlock
          label="2. Provide it - memoise the value!"
          code={`function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>('light');

  const value = useMemo(
    () => ({ theme, toggle: () => setTheme((t) => (t === 'dark' ? 'light' : 'dark')) }),
    [theme],   // without this, a new object every render re-renders every consumer
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}`}
        />
        <CodeBlock
          label="3. Read it with a hook that fails loudly"
          code={`export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === null) throw new Error('useTheme() must be used inside <ThemeProvider>');
  return context;
}`}
        />

        <Note>
          <strong>When NOT to use context:</strong> if only one component needs the value, keep it as
          local state. Context earns its place when many components, at different depths, need the same
          thing - theme, auth, locale, feature flags.
        </Note>
      </Section>
    </ConceptPage>
  );
}

/** The controls sit at the top and write to the context. */
function ThemeControls() {
  const { theme, setTheme, toggle } = useTheme();

  return (
    <div className="row" style={{ marginBottom: '.8rem' }}>
      {(['light', 'dark', 'system'] as Theme[]).map((option) => (
        <button
          key={option}
          className={theme === option ? 'primary' : ''}
          onClick={() => setTheme(option)}
        >
          {option}
        </button>
      ))}
      <button onClick={toggle}>Toggle</button>
    </div>
  );
}

/**
 * A component in the middle that takes NO props and passes NONE on.
 * This is the point of context - it is not part of the chain at all.
 */
function MiddleLayer() {
  return (
    <div className="panel panel--soft" style={{ margin: 0 }}>
      <p className="muted" style={{ margin: 0, fontSize: '.85rem' }}>
        MiddleLayer - it knows nothing about the theme and forwards nothing.
      </p>
      <DeeplyNested />
    </div>
  );
}

function DeeplyNested() {
  const { theme, resolved } = useTheme();

  return (
    <div
      style={{
        marginTop: '.6rem',
        padding: '.6rem .8rem',
        borderRadius: 8,
        border: '1px solid var(--border)',
        background: resolved === 'dark' ? '#0b1220' : '#ffffff',
        color: resolved === 'dark' ? '#dbe4f0' : '#0b1220',
      }}
    >
      <strong>DeeplyNested</strong>
      <p style={{ margin: '.25rem 0 0', fontSize: '.85rem' }}>
        I read the theme directly: selected = <span className="mono">{theme}</span>, resolved ={' '}
        <span className="mono">{resolved}</span>
      </p>
    </div>
  );
}
