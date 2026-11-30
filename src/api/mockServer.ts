/**
 * A fake backend that lives in the browser.
 *
 * WHY THIS EXISTS: this playground has no server, but the API-calls page must
 * still show real `fetch` and real `axios` calls. So we install a small
 * interceptor in front of `window.fetch` that answers anything under `/api/`.
 *
 * Everything else is passed straight through to the real fetch, so this cannot
 * break Vite's own requests.
 *
 * The interceptor is imported first in main.tsx, before any component runs.
 */

export interface ApiUser {
  id: number;
  name: string;
  email: string;
}

export type NewApiUser = Omit<ApiUser, 'id'>;

let users: ApiUser[] = [
  { id: 1, name: 'Vishnu', email: 'vishnu@example.com' },
  { id: 2, name: 'Vinith', email: 'vinith@example.com' },
  { id: 3, name: 'Rohith', email: 'rohith@example.com' },
];

let nextId = 4;

/** Pretend the network is not instant, so loading states are visible. */
const LATENCY_MS = 450;

const realFetch = window.fetch.bind(window);

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function urlOf(input: RequestInfo | URL): string {
  if (typeof input === 'string') return input;
  if (input instanceof URL) return input.toString();
  return input.url;
}

window.fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
  const url = urlOf(input);

  // Not ours - let the real fetch handle it (Vite assets, HMR, ...).
  if (!url.startsWith('/api/')) {
    return realFetch(input, init);
  }

  await delay(LATENCY_MS);

  const method = (init?.method ?? 'GET').toUpperCase();

  // ?fail=1 makes the request fail, so error handling can be demonstrated.
  if (url.includes('fail=1')) {
    return jsonResponse({ message: 'The server exploded (simulated).' }, 500);
  }

  if (url.startsWith('/api/users') && method === 'GET') {
    return jsonResponse([...users]);
  }

  if (url.startsWith('/api/users') && method === 'POST') {
    const body = JSON.parse(String(init?.body ?? '{}')) as Partial<NewApiUser>;
    const created: ApiUser = {
      id: nextId++,
      name: body.name ?? '',
      email: body.email ?? '',
    };
    users = [...users, created];
    return jsonResponse(created, 201);
  }

  const deleteMatch = /^\/api\/users\/(\d+)/.exec(url);
  if (deleteMatch && method === 'DELETE') {
    const id = Number(deleteMatch[1]);
    users = users.filter((user) => user.id !== id);
    return new Response(null, { status: 204 });
  }

  return jsonResponse({ message: `No mock route for ${method} ${url}` }, 404);
};

/** Used by the API page to show what the mock is holding. */
export function mockUserCount(): number {
  return users.length;
}
