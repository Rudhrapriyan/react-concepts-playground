// ---------------------------------------------------------------------------
// CONCEPT 20a - React DOM, the entry point.
//
// This is the one place React is attached to the actual page. Everything after
// this is components rendering components.
//
//   1. The mock API is imported FIRST (a bare side-effect import) so that
//      window.fetch is patched before any component can call it.
//   2. createRoot() takes a real DOM element and gives React control of it.
//   3. Providers wrap the tree, so every route below can use the router, the
//      query client and the auth context.
// ---------------------------------------------------------------------------

import './api/mockServer';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from 'react-router-dom';

import './index.css';
import { router } from './app/routes';
import { AuthProvider } from './context/AuthContext';

/**
 * The TanStack Query client. Created once, outside the component tree, so the
 * cache survives re-renders.
 */
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000, // treat data as fresh for 30s
      retry: 1, // one retry on failure
      refetchOnWindowFocus: false,
    },
  },
});

const rootElement = document.getElementById('root');

if (rootElement === null) {
  throw new Error('Could not find the #root element. Check index.html.');
}

createRoot(rootElement).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </QueryClientProvider>
  </StrictMode>,
);
