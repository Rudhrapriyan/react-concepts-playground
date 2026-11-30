import { useState } from 'react';
import { ConceptPage, CodeBlock, Note, QAList, Section } from '../../components/ConceptPage';
import { useDebounce } from '../../hooks/useDebounce';
import { useFetch } from '../../hooks/useFetch';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import type { ApiUser } from '../../api/mockServer';

/**
 * CONCEPT 18 - CUSTOM HOOKS.
 *
 * A custom hook is a function whose name starts with `use` and which calls other
 * hooks. That is the entire definition. It is how you extract stateful logic out
 * of a component and reuse it - not the UI, just the behaviour.
 */
export default function CustomHooksDemo() {
  return (
    <ConceptPage
      number={18}
      title="Custom Hooks"
      lead="Reuse stateful logic across components by extracting it into a function that starts with use. This is the replacement for mixins, higher-order components and render props."
      whyItMatters={
        <>
          <p>
            Two components that both need "debounce a search term" or "persist this in localStorage"
            should not each contain their own copy of the same twenty lines. Copy-paste means the bug you
            fix in one is still broken in the other.
          </p>
          <p>
            A custom hook fixes that without changing the component tree. There is no wrapper element, no
            extra prop, no new component to name - just a function you call, returning exactly the values
            that logic produces.
          </p>
        </>
      }
      interview={
        <QAList
          items={[
            'A custom hook is a plain function starting with use that calls other hooks. There is no registry and no special API - React only uses the name to check the rules of hooks.',
            'Hooks share LOGIC, not state. Two components calling useLocalStorage("theme") each get their own state; they do not share one.',
            'To share actual state between components, you need lifted state, Context, or a store - not a custom hook.',
            'Return an array when the order is obvious (like useState) and an object when there are several named values, so callers can pick what they need.',
            'Extract a hook when the logic is reused, or when it makes a component easier to read. Do not extract a hook that is used once and is not clearer for it.',
            'The rules of hooks still apply inside a custom hook: top level only, and it must be called from a component or another hook.',
            'Common real-world examples: useDebounce, useLocalStorage, useFetch, useMediaQuery, useOnClickOutside, useForm, usePagination.',
          ]}
        />
      }
    >
      <Section title="useLocalStorage - state that survives a reload">
        <LocalStorageDemo />
      </Section>

      <Section title="useDebounce - wait for the user to pause">
        <DebounceDemo />
      </Section>

      <Section title="useFetch - loading, error and cancellation, once">
        <FetchDemo />
      </Section>

      <Section title="What a custom hook actually is">
        <CodeBlock
          code={`// src/hooks/useDebounce.ts
export function useDebounce<T>(value: T, delayMs = 300): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);   // cancel the previous attempt
  }, [value, delayMs]);

  return debounced;
}

// used in any component - same behaviour, no shared state
const [term, setTerm] = useState('');
const debouncedTerm = useDebounce(term, 400);`}
        />
        <Note>
          <strong>The three rules, applied to your own hook:</strong> name it{' '}
          <code className="inline">useXxx</code>, call hooks only at its top level, and make sure any
          effect has its dependencies right. Nothing else is required - there is no registration step.
        </Note>
      </Section>

      <Section title="What to extract">
        <table className="grid">
          <thead>
            <tr>
              <th>Hook</th>
              <th>Hides</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="mono">useDebounce(value, ms)</td>
              <td>a timer plus its cleanup</td>
            </tr>
            <tr>
              <td className="mono">useLocalStorage(key, initial)</td>
              <td>reading, parsing and writing storage</td>
            </tr>
            <tr>
              <td className="mono">useFetch(url)</td>
              <td>loading / error / abort state</td>
            </tr>
            <tr>
              <td className="mono">useMediaQuery(query)</td>
              <td>matchMedia plus a resize listener</td>
            </tr>
            <tr>
              <td className="mono">useOnClickOutside(ref, fn)</td>
              <td>a document listener and its cleanup</td>
            </tr>
            <tr>
              <td className="mono">useToggle(initial)</td>
              <td>the boolean plus a stable flip function</td>
            </tr>
          </tbody>
        </table>
      </Section>
    </ConceptPage>
  );
}

/* ------------------------------------------------------------- demos ---- */

function LocalStorageDemo() {
  const [draft, setDraft] = useLocalStorage('playground.draft', '');
  const [savedCount, setSavedCount] = useLocalStorage('playground.savedCount', 0);

  return (
    <div>
      <p className="muted" style={{ fontSize: '.88rem' }}>
        Type something, then reload the page. It is still here - and so is the counter, because both are
        backed by localStorage.
      </p>
      <label className="field">
        <span>Draft (persisted)</span>
        <textarea
          rows={3}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="type, then reload the page"
        />
      </label>
      <div className="row">
        <button onClick={() => setSavedCount((count) => count + 1)}>Saved {savedCount} times</button>
        <button
          onClick={() => {
            setDraft('');
            setSavedCount(0);
          }}
        >
          Clear both
        </button>
      </div>
      <CodeBlock
        code={`const [draft, setDraft] = useLocalStorage('playground.draft', '');
// same API as useState - including the functional updater
setDraft('hello');
setSavedCount((c) => c + 1);`}
      />
    </div>
  );
}

function DebounceDemo() {
  const [term, setTerm] = useState('');
  const debounced = useDebounce(term, 500);

  return (
    <div>
      <p className="muted" style={{ fontSize: '.88rem' }}>
        Type quickly. The top value updates immediately; the debounced one only settles half a second
        after you stop - which is when you would fire a request.
      </p>
      <label className="field">
        <span>Search</span>
        <input
          type="text"
          value={term}
          onChange={(event) => setTerm(event.target.value)}
          placeholder="type fast..."
        />
      </label>
      <dl className="kv">
        <dt>term</dt>
        <dd className="mono">{term || '(empty)'}</dd>
        <dt>useDebounce(term, 500)</dt>
        <dd className="mono">{debounced || '(empty)'}</dd>
      </dl>
      <CodeBlock
        code={`const debounced = useDebounce(term, 500);

// the effect that would do the work runs only when the DEBOUNCED value settles
useEffect(() => {
  if (!debounced) return;
  search(debounced);
}, [debounced]);`}
      />
    </div>
  );
}

function FetchDemo() {
  const [reloadKey, setReloadKey] = useState(0);
  const { data, loading, error, refetch } = useFetch<ApiUser[]>(`/api/users?k=${reloadKey}`);

  return (
    <div>
      <p className="muted" style={{ fontSize: '.88rem' }}>
        One hook, and the component has no idea about loading flags, error strings or AbortController.
      </p>
      <div className="row" style={{ marginBottom: '.6rem' }}>
        <button className="primary" onClick={refetch} disabled={loading}>
          {loading ? 'Loading...' : 'Refetch'}
        </button>
        <button onClick={() => setReloadKey((key) => key + 1)}>Change the url (triggers a refetch)</button>
      </div>

      {error ? <p className="error">{error}</p> : null}
      {data ? (
        <ul className="tight">
          {data.map((user) => (
            <li key={user.id}>
              {user.name} - <span className="mono">{user.email}</span>
            </li>
          ))}
        </ul>
      ) : null}

      <CodeBlock
        code={`const { data, loading, error, refetch } = useFetch<ApiUser[]>('/api/users');

// inside the hook: an effect with an AbortController in its cleanup,
// so the request is cancelled when the component unmounts.`}
      />
    </div>
  );
}
