/**
 * One source of truth for the concept list.
 *
 * The sidebar and the home page both render from this array, so adding a
 * concept later means adding one entry here plus one route - nothing else.
 *
 * NOTE ON IMPORTS: this file uses `import type` for types, because the project
 * has `verbatimModuleSyntax` enabled - type-only imports must be marked, or the
 * emitted JavaScript would import something that does not exist at runtime.
 */
export interface Concept {
  /** URL path, e.g. '/state' */
  readonly path: string;
  /** Shown in the sidebar and on the card */
  readonly title: string;
  /** One-line description */
  readonly blurb: string;
}

export const CONCEPTS: readonly Concept[] = [
  { path: '/', title: 'What is React?', blurb: 'A JavaScript library for building interactive UIs and SPAs.' },
  { path: '/components', title: 'Components', blurb: 'Reusable UI pieces built from JSX + JavaScript/TypeScript.' },
  { path: '/jsx', title: 'JSX', blurb: 'HTML-like syntax inside JavaScript that describes the UI.' },
  { path: '/props', title: 'Props', blurb: 'Pass data from parent components down to child components.' },
  { path: '/state', title: 'State', blurb: 'Component-owned data, managed with useState and other hooks.' },
  { path: '/data-binding', title: 'Data Binding', blurb: 'Display with {} and update the UI through event handlers.' },
  { path: '/conditional-rendering', title: 'Conditional Rendering', blurb: 'Show or hide UI with if, ternary and &&.' },
  { path: '/lists-and-keys', title: 'Lists & Keys', blurb: 'Render arrays with .map() and identify items with key.' },
  { path: '/events', title: 'Event Handling', blurb: 'React to user actions with onClick, onChange and friends.' },
  { path: '/hooks', title: 'Hooks', blurb: 'useState, useEffect, useRef, useMemo, useCallback.' },
  { path: '/lifecycle', title: 'Lifecycle & Side Effects', blurb: 'Run and clean up side effects with useEffect.' },
  { path: '/context', title: 'Context API', blurb: 'Share data without prop-drilling through every level.' },
  { path: '/routing', title: 'Routing', blurb: 'Navigate between views with React Router.' },
  { path: '/protected-routes', title: 'Protected Routes', blurb: 'Restrict pages based on authentication or role.' },
  { path: '/lazy-loading', title: 'Lazy Loading', blurb: 'Load components on demand with React.lazy + Suspense.' },
  { path: '/api-calls', title: 'API Calls', blurb: 'fetch, axios and TanStack Query against a backend.' },
  { path: '/forms', title: 'Forms', blurb: 'Controlled inputs, submission and validation.' },
  { path: '/custom-hooks', title: 'Custom Hooks', blurb: 'Package stateful logic so it can be reused.' },
  { path: '/rxjs', title: 'RxJS & Observables', blurb: 'Reactive streams in React, when you actually need them.' },
  { path: '/react-dom', title: 'React DOM', blurb: 'createRoot, refs to real DOM nodes, and portals.' },
];
