import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ConceptPage, CodeBlock, Note, QAList, Section } from '../../components/ConceptPage';
import { createUserWithAxios, deleteUserWithAxios, getUsersWithAxios } from '../../api/client';
import type { ApiUser, NewApiUser } from '../../api/mockServer';

/**
 * CONCEPT 16 - API CALLS.
 *
 * Three ways to talk to a backend, side by side:
 *   1. fetch        - built into the browser, no dependency
 *   2. axios        - a library, with interceptors and a nicer API
 *   3. TanStack Query - not a client at all, but a cache + state manager on top
 *
 * There is no server here. src/api/mockServer.ts patches window.fetch, so all
 * three really do make requests - they just land in the browser.
 */

type Mode = 'fetch' | 'axios' | 'query';

async function fetchUsers(): Promise<ApiUser[]> {
  const response = await fetch('/api/users');
  if (!response.ok) {
    throw new Error(`Request failed with HTTP ${response.status}`);
  }
  return (await response.json()) as ApiUser[];
}

async function fetchUsersFailing(): Promise<ApiUser[]> {
  const response = await fetch('/api/users?fail=1');
  if (!response.ok) {
    throw new Error(`Request failed with HTTP ${response.status}`);
  }
  return (await response.json()) as ApiUser[];
}

export default function ApiCallsDemo() {
  const [mode, setMode] = useState<Mode>('query');

  return (
    <ConceptPage
      number={16}
      title="API Calls"
      lead="Fetch backend data with fetch, axios, or a data-fetching library like TanStack Query. The hard part is never the request - it is the loading, error, caching and refetching around it."
      whyItMatters={
        <>
          <p>
            A raw request is three lines. Everything that makes it production-ready is the other thirty:
            showing a loading state, showing an error, not setting state after the component is gone,
            avoiding a refetch on every render, keeping two components that need the same data from
            fetching it twice, and updating the screen after a write.
          </p>
          <p>
            That is the real choice being made here. fetch and axios give you the transport; a library
            like TanStack Query gives you the cache and the states.
          </p>
        </>
      }
      interview={
        <QAList
          items={[
            'fetch is built in but does not reject on HTTP errors - a 404 or 500 still resolves. You must check response.ok yourself. axios rejects for you, on any status outside 2xx.',
            'Both fetch and axios need you to manage loading, error and caching by hand. TanStack Query gives you caching, deduplication, background refetching, retries and mutations out of the box.',
            'Never call fetch directly in the component body - that fires on every render. Put it in useEffect with the right dependencies, or let the query library own it.',
            'Cancel the request on unmount (AbortController) or you may set state on a component that is gone. React 18 no longer warns about this, but the leak is real.',
            'TanStack Query keys the cache by queryKey. The same key in two components means one request. After a mutation, invalidate the key to refetch.',
            'Prefer a library once the app has more than a couple of endpoints: the boilerplate you avoid is exactly the part that is easy to get subtly wrong.',
            'For SSR, data fetching moves to the server (loaders, server components) so the first paint has the data instead of a spinner.',
          ]}
        />
      }
    >
      <Section title="Pick a technique">
        <div className="row" style={{ marginBottom: '.8rem' }}>
          {(['fetch', 'axios', 'query'] as Mode[]).map((option) => (
            <button
              key={option}
              className={mode === option ? 'primary' : ''}
              onClick={() => setMode(option)}
            >
              {option === 'query' ? 'TanStack Query' : option}
            </button>
          ))}
        </div>

        {mode === 'fetch' && <FetchPanel />}
        {mode === 'axios' && <AxiosPanel />}
        {mode === 'query' && <QueryPanel />}
      </Section>

      <Section title="The three, compared">
        <table className="grid">
          <thead>
            <tr>
              <th></th>
              <th>fetch</th>
              <th>axios</th>
              <th>TanStack Query</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Dependency</td>
              <td>none (built in)</td>
              <td>one small library</td>
              <td>one library, built on either</td>
            </tr>
            <tr>
              <td>Rejects on 4xx/5xx</td>
              <td>no - check response.ok</td>
              <td>yes</td>
              <td>yes, if the fetcher throws</td>
            </tr>
            <tr>
              <td>Caching</td>
              <td>you build it</td>
              <td>you build it</td>
              <td>built in, keyed</td>
            </tr>
            <tr>
              <td>Loading / error state</td>
              <td>you build it</td>
              <td>you build it</td>
              <td>isPending / isError</td>
            </tr>
            <tr>
              <td>Interceptors</td>
              <td>wrap it yourself</td>
              <td>built in</td>
              <td>not its job</td>
            </tr>
            <tr>
              <td>Dedupe + refetch</td>
              <td>no</td>
              <td>no</td>
              <td>yes</td>
            </tr>
          </tbody>
        </table>
      </Section>

      <Section title="A pattern worth copying: the fetcher is separate">
        <p className="muted">
          All three panels below call the same shape of function - a plain async function that returns
          data or throws. Keeping the transport in <code className="inline">src/api/</code> means you can
          swap fetch for axios, or axios for TanStack Query, without touching a component.
        </p>
        <CodeBlock
          code={`// src/api/users.ts  - knows nothing about React
export async function fetchUsers(): Promise<ApiUser[]> {
  const response = await fetch('/api/users');
  if (!response.ok) throw new Error(\`HTTP \${response.status}\`);
  return response.json() as Promise<ApiUser[]>;
}

// the component just consumes it
const { data, isPending, isError } = useQuery({ queryKey: ['users'], queryFn: fetchUsers });`}
        />
      </Section>
    </ConceptPage>
  );
}

/* ---------------------------------------------------------------- fetch ---- */

function FetchPanel() {
  const [users, setUsers] = useState<ApiUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    fetch('/api/users', { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return (await response.json()) as ApiUser[];
      })
      .then((data) => {
        setUsers(data);
        setLoading(false);
      })
      .catch((cause: unknown) => {
        if (cause instanceof DOMException && cause.name === 'AbortError') return;
        setError(cause instanceof Error ? cause.message : 'Failed');
        setLoading(false);
      });

    return () => controller.abort();
  }, []);

  return (
    <div>
      <p className="muted" style={{ fontSize: '.88rem' }}>
        Plain <code className="inline">fetch</code> in an effect, with an AbortController for cleanup.
        Note how much of this file is state management rather than the request itself.
      </p>

      {loading ? <p className="muted">Loading...</p> : null}
      {error ? <p className="error">{error}</p> : null}

      {!loading && !error ? (
        <table className="grid">
          <thead>
            <tr>
              <th>Id</th>
              <th>Name</th>
              <th>Email</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td>{user.id}</td>
                <td>{user.name}</td>
                <td className="mono">{user.email}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : null}

      <CodeBlock
        code={`useEffect(() => {
  const controller = new AbortController();

  fetch('/api/users', { signal: controller.signal })
    .then(async (r) => {
      if (!r.ok) throw new Error(\`HTTP \${r.status}\`);  // fetch does NOT throw on 404
      return r.json();
    })
    .then(setUsers)
    .catch(setError);

  return () => controller.abort();   // cancel if we unmount first
}, []);`}
      />
    </div>
  );
}

/* ---------------------------------------------------------------- axios ---- */

function AxiosPanel() {
  const [users, setUsers] = useState<ApiUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    getUsersWithAxios()
      .then((data) => {
        if (active) {
          setUsers(data);
          setLoading(false);
        }
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(cause instanceof Error ? cause.message : 'Failed');
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      <p className="muted" style={{ fontSize: '.88rem' }}>
        The same request through axios. The response body is already parsed, a non-2xx status rejects, and
        baseURL/timeout/headers live on the instance in{' '}
        <code className="inline">src/api/client.ts</code>.
      </p>

      {loading ? <p className="muted">Loading...</p> : null}
      {error ? <p className="error">{error}</p> : null}

      {!loading && !error ? (
        <ul className="tight">
          {users.map((user) => (
            <li key={user.id}>
              {user.name} - <span className="mono">{user.email}</span>
            </li>
          ))}
        </ul>
      ) : null}

      <CodeBlock
        code={`// src/api/client.ts
export const api = axios.create({
  baseURL: '',
  adapter: 'fetch',        // so our in-browser mock can answer it
  timeout: 8000,
  headers: { 'Content-Type': 'application/json' },
});

// usage
const { data } = await api.get<ApiUser[]>('/api/users');

// interceptors: run for every request / response
api.interceptors.request.use((config) => {
  config.headers.Authorization = \`Bearer \${token}\`;
  return config;
});`}
      />
    </div>
  );
}

/* ------------------------------------------------------ TanStack Query ---- */

function QueryPanel() {
  const queryClient = useQueryClient();
  const [name, setName] = useState('Kavya');
  const [email, setEmail] = useState('kavya@example.com');
  const [forceError, setForceError] = useState(false);

  const usersQuery = useQuery({
    queryKey: ['users', forceError],
    queryFn: forceError ? fetchUsersFailing : fetchUsers,
  });

  const createMutation = useMutation({
    mutationFn: (user: NewApiUser) => createUserWithAxios(user),
    onSuccess: () => {
      // Any component using this key refetches. That is the whole update story.
      void queryClient.invalidateQueries({ queryKey: ['users'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => deleteUserWithAxios(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['users'] });
    },
  });

  return (
    <div>
      <p className="muted" style={{ fontSize: '.88rem' }}>
        TanStack Query owns the loading, error and caching states. Notice there is no{' '}
        <code className="inline">useState</code> for the list, no effect, and no manual refetch after a
        write.
      </p>

      <div className="row" style={{ marginBottom: '.6rem' }}>
        <input
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          style={{ maxWidth: 160 }}
        />
        <input
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          style={{ maxWidth: 220 }}
        />
        <button
          className="primary"
          disabled={createMutation.isPending}
          onClick={() => createMutation.mutate({ name, email })}
        >
          {createMutation.isPending ? 'Saving...' : 'Add user'}
        </button>
        <button onClick={() => void usersQuery.refetch()} disabled={usersQuery.isFetching}>
          {usersQuery.isFetching ? 'Refetching...' : 'Refetch'}
        </button>
        <button onClick={() => setForceError((value) => !value)}>
          {forceError ? 'Use the working endpoint' : 'Simulate a 500'}
        </button>
      </div>

      {usersQuery.isPending ? <p className="muted">Loading...</p> : null}

      {usersQuery.isError ? (
        <p className="error">
          {usersQuery.error instanceof Error ? usersQuery.error.message : 'Request failed'} - this is what
          a failed query looks like.
        </p>
      ) : null}

      {usersQuery.data ? (
        <table className="grid">
          <thead>
            <tr>
              <th>Id</th>
              <th>Name</th>
              <th>Email</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {usersQuery.data.map((user) => (
              <tr key={user.id}>
                <td>{user.id}</td>
                <td>{user.name}</td>
                <td className="mono">{user.email}</td>
                <td>
                  <button onClick={() => deleteMutation.mutate(user.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : null}

      <CodeBlock
        code={`// READ - cached by key, deduped across components
const usersQuery = useQuery({
  queryKey: ['users'],
  queryFn: fetchUsers,
});

// WRITE - then invalidate the key so the list refetches
const createMutation = useMutation({
  mutationFn: createUser,
  onSuccess: () => queryClient.invalidateQueries({ queryKey: ['users'] }),
});

createMutation.mutate({ name, email });

// states you get for free
usersQuery.isPending   // first load
usersQuery.isFetching  // any fetch, including background refetch
usersQuery.isError / .error
usersQuery.isSuccess / .data`}
      />

      <Note>
        Try clicking <strong>Add user</strong> twice, or opening this page in two tabs - the cache and the
        invalidation are doing the work, not the component.
      </Note>
    </div>
  );
}
