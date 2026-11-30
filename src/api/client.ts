import axios from 'axios';
import type { ApiUser, NewApiUser } from './mockServer';

/**
 * A pre-configured axios instance.
 *
 * Two things worth noticing, because they come up in interviews:
 *
 *  1. `baseURL` lives here, so every call is relative and the URL is configured
 *     in one place. Change it per environment and nothing else moves.
 *
 *  2. `adapter: 'fetch'` makes axios use the Fetch API instead of
 *     XMLHttpRequest. That matters here because our in-browser mock
 *     (mockServer.ts) patches `window.fetch` - and it is also a good reminder
 *     that axios is a wrapper over the platform, not a different transport.
 */
export const api = axios.create({
  baseURL: '',
  adapter: 'fetch',
  timeout: 8000,
  headers: { 'Content-Type': 'application/json' },
});

export async function getUsersWithAxios(): Promise<ApiUser[]> {
  const response = await api.get<ApiUser[]>('/api/users');
  return response.data;
}

export async function createUserWithAxios(user: NewApiUser): Promise<ApiUser> {
  const response = await api.post<ApiUser>('/api/users', user);
  return response.data;
}

export async function deleteUserWithAxios(id: number): Promise<void> {
  await api.delete(`/api/users/${id}`);
}
