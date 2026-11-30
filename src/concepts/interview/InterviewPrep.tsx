import { useState } from 'react';

/**
 * INTERVIEW PREP
 *
 * The same material as the concept pages, compressed into question form. Each
 * answer is what you would actually say out loud - short, correct, and with the
 * detail that separates a memorised answer from an understood one.
 */

interface Question {
  q: string;
  a: string;
}

interface Topic {
  topic: string;
  questions: Question[];
}

const TOPICS: Topic[] = [
  {
    topic: 'Core & rendering',
    questions: [
      {
        q: 'What is React, in one sentence?',
        a: 'A JavaScript library for building user interfaces out of components, where you describe what the UI should look like for the current state and React works out the minimum DOM changes to get there.',
      },
      {
        q: 'Library or framework?',
        a: 'A library. React only does the view layer. Routing, data fetching and state management are separate choices (React Router, TanStack Query, Redux/Zustand). That is the main difference from Angular, which is a framework with an opinion about all of it.',
      },
      {
        q: 'What is the virtual DOM and why does it help?',
        a: 'It is an in-memory description of the UI. On every render React builds a new tree, diffs it against the previous one (reconciliation), and applies only the differences to the real DOM. Real DOM operations are expensive; diffing is cheap, so you do far fewer of them. Note: it is an implementation detail, not the headline feature - the headline is declarative rendering.',
      },
      {
        q: 'What is JSX?',
        a: 'Syntactic sugar that compiles to function calls - jsx("h1", { children: "Hi" }) - not HTML and not a string. Because it is JavaScript, expressions work inside {}, and the compiler handles it, not the browser.',
      },
      {
        q: 'Why does a component need a single root element?',
        a: 'A component returns one value. If you need siblings, wrap them in a Fragment (<>...</>), which groups them without adding an element to the DOM.',
      },
      {
        q: 'What is the difference between state and props?',
        a: 'Props are inputs passed in from the parent and are read-only. State is data the component owns and can change, and changing it schedules a re-render. Data flows down through props; events flow up through callback props.',
      },
      {
        q: 'What causes a re-render?',
        a: 'A state update in that component or an ancestor, a context value changing that the component consumes, or a parent re-rendering (which re-renders children unless they are memoised). Changing a ref does not cause a re-render.',
      },
      {
        q: 'Controlled vs uncontrolled components?',
        a: 'Controlled: the value lives in React state (value + onChange), so React is the source of truth - needed for live validation and conditional enabling. Uncontrolled: the DOM holds the value (defaultValue), read via a ref or FormData - less code, no live feedback.',
      },
    ],
  },
  {
    topic: 'Hooks',
    questions: [
      {
        q: 'What are the rules of hooks and why do they exist?',
        a: 'Only call hooks at the top level of a component or another hook - never inside a condition, loop or nested function. React matches hooks to their state by call ORDER, so a conditional hook shifts the order and state lands on the wrong hook.',
      },
      {
        q: 'useState vs useRef?',
        a: 'useState stores a value that affects rendering and triggers a re-render when it changes. useRef gives you the same mutable object on every render and does NOT trigger a re-render - it is for DOM nodes, timer ids, previous values.',
      },
      {
        q: 'Explain useEffect and its dependency array.',
        a: 'It runs side effects after render. The array lists what the effect reads. [] means "reads nothing from this render", so it runs once on mount. [a] runs on mount and whenever a changes. No array runs after every render. The function you return is cleanup, which runs before the next run and on unmount.',
      },
      {
        q: 'When does the cleanup function run?',
        a: 'Before the effect runs again, and when the component unmounts. That is what makes the timer example correct: turning the timer off triggers cleanup, which clears the interval.',
      },
      {
        q: 'useMemo vs useCallback?',
        a: 'useMemo caches a computed VALUE; useCallback caches a FUNCTION identity. Both take a dependency array. useCallback(fn, deps) is essentially useMemo(() => fn, deps). They are performance tools - add them when you can point at the re-render or the expensive calculation they fix.',
      },
      {
        q: 'What is a custom hook?',
        a: 'A function whose name starts with use that calls other hooks. It shares LOGIC, not state - two components calling it get their own independent state. There is no registration step; the name is how React enforces the rules.',
      },
      {
        q: 'What is the stale closure problem?',
        a: 'An effect, timeout or subscription captures values from the render in which it was created. If it fires later it sees those old values. Fixes: add the value to the dependency array, use the functional state updater (setCount(c => c + 1)), or read from a ref.',
      },
      {
        q: 'Why does my effect run twice in development?',
        a: 'StrictMode deliberately mounts, unmounts and remounts components in development to surface missing cleanup. It never happens in a production build. If it breaks your code, the cleanup is wrong.',
      },
    ],
  },
  {
    topic: 'State & data flow',
    questions: [
      {
        q: 'Why must state be updated immutably?',
        a: 'React compares by reference to decide whether anything changed. Mutating an array or object keeps the same reference, so React sees no change and skips the render - the UI silently goes stale. Always create new objects: setItems([...items, x]), setUser({...user, name}).',
      },
      {
        q: 'Why are state updates asynchronous?',
        a: 'React batches them and applies them before the next render. Reading the state variable immediately after the setter gives you the OLD value. Use the functional updater when the new value depends on the old one.',
      },
      {
        q: 'How do you share state between two components?',
        a: 'Lift it to their closest common parent and pass it down, or use Context if it is needed at many depths, or a store (Redux/Zustand) if it is genuinely global and frequently updated.',
      },
      {
        q: 'When would you use useReducer over useState?',
        a: 'When the next state depends on the previous in non-trivial ways, when several values change together, or when you want the transitions to be named and testable. The reducer is a pure function, so it is easy to unit test.',
      },
      {
        q: 'What is prop drilling and how do you avoid it?',
        a: 'Passing props through components that do not use them just to reach a deep descendant. Avoid it by composing (pass the component as children), by lifting state, or with Context.',
      },
      {
        q: 'What does Context NOT do?',
        a: 'It is not a state manager and not a performance optimisation. Every consumer re-renders when the value changes, so the value must be memoised. It solves transport, not state.',
      },
    ],
  },
  {
    topic: 'Lists, keys & events',
    questions: [
      {
        q: 'Why are keys important?',
        a: 'They let React match elements between renders, so it can move DOM nodes instead of rebuilding them and can keep each item\'s state attached to the right item. A stable id is ideal; the array index is a last resort.',
      },
      {
        q: 'When does using the index as a key break?',
        a: 'When the list is reordered, filtered or has items removed. React reuses the node at position 0 for whatever is now first, so DOM state (an uncontrolled input, a checkbox, an animation) jumps to the wrong row.',
      },
      {
        q: 'What is an event in React?',
        a: 'A synthetic event - React\'s normalised wrapper around the native event, so behaviour is identical across browsers and updates inside one handler are batched. Since React 17 listeners attach to the root container, and event pooling was removed, so you can read the event asynchronously.',
      },
      {
        q: 'Why does onClick={handleClick()} not work?',
        a: 'It calls the function during render and passes its return value. You want to pass the function: onClick={handleClick}, or wrap it when you need arguments: onClick={() => remove(id)}.',
      },
    ],
  },
  {
    topic: 'Performance',
    questions: [
      {
        q: 'How do you stop a child re-rendering unnecessarily?',
        a: 'Wrap the child in React.memo, and make sure the props it receives are stable - which usually means useCallback for function props and useMemo for object props. Without stable props, memo does nothing.',
      },
      {
        q: 'What does React.memo do?',
        a: 'Shallow-compares the props and skips the re-render if they are equal. It is a performance tool with a cost, so apply it where a re-render is actually expensive - long lists, heavy charts - not everywhere.',
      },
      {
        q: 'How would you handle a list of 10,000 rows?',
        a: 'Virtualise it - render only the visible window (TanStack Virtual, react-window). Then memoise the row component with a stable key, and move any expensive per-row work into useMemo or out of the render entirely.',
      },
      {
        q: 'What is code splitting in React?',
        a: 'React.lazy plus Suspense, or route-level splitting with the router. Each lazily imported module becomes its own chunk fetched on demand. Start at the route level, and preload the chunks the user is likely to need next.',
      },
      {
        q: 'How do you find a performance problem?',
        a: 'React DevTools Profiler to see which components re-render and why, the browser Performance tab for long tasks and layout thrash, and the Network tab for bundle size and waterfalls. Measure before optimising.',
      },
    ],
  },
  {
    topic: 'Routing & data fetching',
    questions: [
      {
        q: 'How do you protect a route?',
        a: 'A wrapper component that renders an <Outlet /> when allowed and <Navigate /> when not, used as a layout route in the route table. Redirect with replace so the blocked URL is not in history, and pass the original path so you can return after login. And remember: this is UX, not security - the server must enforce authorisation too.',
      },
      {
        q: 'fetch vs axios vs TanStack Query?',
        a: 'fetch is built in but does not reject on 4xx/5xx - you check response.ok. axios rejects for you and adds interceptors, timeouts and a baseURL. TanStack Query is not a transport: it is a cache and state manager that gives you caching, deduplication, background refetching, retries and mutations on top of either.',
      },
      {
        q: 'Why not call fetch in the component body?',
        a: 'It would fire on every render, including re-renders caused by unrelated state, and you would lose the ability to cancel. Put it in an effect with correct dependencies, or let a query library own it.',
      },
      {
        q: 'How do you cancel a request?',
        a: 'Pass an AbortController\'s signal to fetch, and abort in the effect cleanup. That stops the request and prevents setting state on a component that has unmounted.',
      },
      {
        q: 'How do you keep the UI in sync after a write?',
        a: 'With TanStack Query, invalidate the query key in onSuccess and every component using that key refetches. Without a library, refetch manually or update the local list optimistically and roll back on error.',
      },
      {
        q: 'What is optimistic UI?',
        a: 'Update the screen immediately as if the write succeeded, then reconcile when the server responds - rolling back and showing an error if it failed. It makes an app feel instant, at the cost of handling the rollback path properly.',
      },
    ],
  },
  {
    topic: 'Patterns & judgement',
    questions: [
      {
        q: 'React vs Angular?',
        a: 'React is a view library with a huge ecosystem and choices to make; Angular is an opinionated framework with routing, DI, forms and HttpClient included. React uses JSX and one-way data flow with explicit hooks; Angular uses templates with two-way binding and dependency injection. Pick based on team and project, not on benchmarks.',
      },
      {
        q: 'When would you use RxJS in React?',
        a: 'Only when the input really is a stream: WebSocket feeds, drag gestures, complex type-aheads needing debounce and cancellation, or merging several event sources. For a normal API call, fetch plus a query library is simpler and better suited to React.',
      },
      {
        q: 'What is the difference between useLayoutEffect and useEffect?',
        a: 'useLayoutEffect runs synchronously after DOM mutations but before the browser paints, so you can measure and reposition without a visible flicker. useEffect runs after paint. Use useLayoutEffect only for measurement and visual fixes - it blocks painting.',
      },
      {
        q: 'How do you handle errors in a component tree?',
        a: 'Error boundaries: a class component with componentDidCatch / getDerivedStateFromError that renders a fallback. They still require a class, since there is no hook equivalent yet. They catch render errors, not errors in event handlers or async code - those need try/catch.',
      },
      {
        q: 'What would you check in a code review of a React PR?',
        a: 'Keys on lists, no state mutation, correct effect dependencies and cleanup, no unnecessary state (derive instead), no props copied into state, stable identities where memoisation matters, and loading and empty states handled.',
      },
    ],
  },
];

export default function InterviewPrep() {
  const [filter, setFilter] = useState('');

  const needle = filter.trim().toLowerCase();
  const topics = TOPICS.map((topic) => ({
    ...topic,
    questions: needle
      ? topic.questions.filter(
          (item) => item.q.toLowerCase().includes(needle) || item.a.toLowerCase().includes(needle),
        )
      : topic.questions,
  })).filter((topic) => topic.questions.length > 0);

  const total = TOPICS.reduce((sum, topic) => sum + topic.questions.length, 0);

  return (
    <article>
      <header className="page-head">
        <h1>
          <span className="badge badge--warn">Q&amp;A</span>
          Interview prep
        </h1>
        <p className="lead">
          {total} questions across {TOPICS.length} areas, answered the way you would actually say them
          out loud. Click a question to reveal the answer.
        </p>
      </header>

      <div className="panel">
        <label className="field" style={{ maxWidth: 380, marginBottom: 0 }}>
          <span>Filter</span>
          <input
            type="search"
            placeholder="try 'key', 'useEffect', 'memo'..."
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
          />
        </label>
      </div>

      {topics.length === 0 ? (
        <p className="muted">Nothing matches "{filter}".</p>
      ) : (
        topics.map((topic) => (
          <section className="panel" key={topic.topic}>
            <h2>{topic.topic}</h2>
            {topic.questions.map((item) => (
              <details className="qa" key={item.q}>
                <summary>{item.q}</summary>
                <p className="muted">{item.a}</p>
              </details>
            ))}
          </section>
        ))
      )}
    </article>
  );
}
