# React Concepts Playground

Twenty small, runnable, commented React demos - built to be **read**, **run** and **broken**, with
an interview-prep Q&A page on top.

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # type-check + production build into dist/
npm run preview   # serve the production build
```

No backend is required. A small in-browser mock (`src/api/mockServer.ts`) answers the API calls, so
the data-fetching page works offline.

---

## What is in here

Every page in the sidebar is a lazy-loaded route, so you can open the Network tab and watch each
page arrive as its own chunk.

| # | Concept | Route |
| --- | --- | --- |
| 1 | What is React? | `/` |
| 2 | Components | `/components` |
| 3 | JSX | `/jsx` |
| 4 | Props | `/props` |
| 5 | State | `/state` |
| 6 | Data Binding | `/data-binding` |
| 7 | Conditional Rendering | `/conditional-rendering` |
| 8 | Lists & Keys | `/lists-and-keys` |
| 9 | Event Handling | `/events` |
| 10 | Hooks | `/hooks` |
| 11 | Lifecycle & Side Effects | `/lifecycle` |
| 12 | Context API | `/context` |
| 13 | Routing | `/routing` |
| 14 | Protected Routes | `/protected-routes` |
| 15 | Lazy Loading | `/lazy-loading` |
| 16 | API Calls | `/api-calls` |
| 17 | Forms | `/forms` |
| 18 | Custom Hooks | `/custom-hooks` |
| 19 | RxJS & Observables | `/rxjs` |
| 20 | React DOM | `/react-dom` |
| Q | Interview prep (35 questions) | `/interview` |

Every concept page has the same shape: a **live demo**, then **"Why it matters"** (what breaks
without it) and **"In an interview"** (what to say, and the follow-up they are really testing).

---

## Project structure

```
src/
  main.tsx                       # CONCEPT 20: createRoot + providers (router, query, auth)
  index.css                      # global styles
  app/
    concepts.ts                  # one source of truth for the sidebar + home cards
    RootLayout.tsx               # shell: sidebar + <Outlet /> inside <Suspense>
    routes.tsx                   # the route table - every page is React.lazy
  components/
    ConceptPage.tsx              # shared page chrome (Section, CodeBlock, Note, QAList)
    ProtectedRoute.tsx           # CONCEPT 14: the guard
  context/
    AuthContext.tsx              # CONCEPT 12: context + custom hook pattern
  hooks/
    useDebounce.ts               # CONCEPT 18: three reusable hooks
    useFetch.ts
    useLocalStorage.ts
  api/
    mockServer.ts                # an in-browser fake backend (patches window.fetch)
    client.ts                    # CONCEPT 16: a configured axios instance
  concepts/
    01-what-is-react/ ... 20-react-dom/
    interview/
    not-found/
```

Each concept folder is self-contained, numbered in learning order.

---

## The stack

| Piece | Choice | Why |
| --- | --- | --- |
| Build tool | **Vite 8** | instant dev server, native ESM, code splitting out of the box |
| UI | **React 19** | the subject |
| Language | **TypeScript** (strict) | types are half of what interviews probe |
| Routing | **React Router 7** | the standard router |
| Server state | **TanStack Query 5** | the modern answer to "how do you fetch data?" |
| HTTP | **axios** (+ fetch) | so the page can compare the two honestly |
| Streams | **RxJS 7** | to show when *not* to use it |

`strict` is on in `tsconfig.app.json`, along with `noUnusedLocals`, `verbatimModuleSyntax` and
`erasableSyntaxOnly` - so the code has to be written properly, not just to compile loosely.

---

## Things worth noticing in the code

- **Every page is a lazy route.** `src/app/routes.tsx` uses `React.lazy` plus a `<Suspense>` in the
  layout, and `src/concepts/15-lazy-loading/` lazy-loads an extra component on demand so you can see
  a chunk arrive.
- **No backend.** `src/api/mockServer.ts` patches `window.fetch` for `/api/*` and adds 450 ms of
  fake latency. `fetch`, `axios` and TanStack Query all really make requests - they just land in the
  browser. `?fail=1` makes a request fail, so error handling is demonstrable.
- **Real, working guards.** The `/admin` route is wrapped in `ProtectedRoute`; sign in on the
  Protected Routes page and it lets you through, sign out and it redirects with the original path.
- **Both context patterns.** `AuthContext` is app-wide; `ThemeContext` is created inside the Context
  page and wrapped around a single section - so you can see a local provider as well as a global one.
- **The index-key bug, live.** The Lists & Keys page renders the same list twice, once with
  `key={row.id}` and once with `key={index}`. Type into the inputs, remove the first row, and watch
  the buggy one misbehave.

---

## Notes

- Node 18+ is required (Node 20 or 22 recommended).
- `npm install` is committed without a lockfile; your first install will generate `package-lock.json`.
- The RxJS page is deliberately opinionated: it shows the integration **and** argues that most React
  apps do not need it. Knowing when not to reach for a tool is an interview answer in itself.

---

## Roadmap - where this can grow next

- [ ] **Testing** - Vitest + React Testing Library, with a test per concept.
- [ ] **Server state in depth** - infinite queries, optimistic updates, prefetching.
- [ ] **Performance lab** - a page that measures re-renders and shows `React.memo` paying off.
- [ ] **Error boundaries** - a working boundary plus a fallback UI.
- [ ] **Suspense for data** - `use()` and Suspense-based data fetching.
- [ ] **Accessibility** - focus management, live regions and keyboard support across the demos.
- [ ] **Server rendering** - an SSR or RSC variant to compare with client rendering.
