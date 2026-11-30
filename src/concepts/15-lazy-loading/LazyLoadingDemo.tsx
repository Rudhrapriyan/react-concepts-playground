import { Suspense, lazy, useState } from 'react';
import { ConceptPage, CodeBlock, Note, QAList, Section } from '../../components/ConceptPage';

/**
 * CONCEPT 15 - LAZY LOADING.
 *
 * React.lazy() turns a static import into a dynamic one, so the component's code
 * becomes a separate file that is fetched the first time it is rendered.
 * <Suspense> says what to show while that fetch is in flight.
 *
 * This whole app works this way - see src/app/routes.tsx.
 */

// NOT imported at the top of the file. This is a dynamic import: the bundler
// splits HeavyWidget into its own chunk.
const HeavyWidget = lazy(() => import('./HeavyWidget'));

export default function LazyLoadingDemo() {
  const [showWidget, setShowWidget] = useState(false);

  return (
    <ConceptPage
      number={15}
      title="Lazy Loading"
      lead="Load components only when they are needed, with React.lazy() and Suspense. It is the cheapest performance win available: the fastest code is the code you never send."
      whyItMatters={
        <>
          <p>
            Every component you import statically goes into the bundle the user downloads before they see
            anything. A charting library, an editor, a heavy admin screen - all of it arrives on the first
            visit, even for users who will never open those screens.
          </p>
          <p>
            Code splitting moves that cost to the moment it is actually needed. The first paint gets
            faster, and the user only pays for what they use.
          </p>
        </>
      }
      interview={
        <QAList
          items={[
            'React.lazy() takes a function that returns a dynamic import and gives back a component. The module must have a default export.',
            'Suspense is required: while the chunk downloads, React needs a fallback to show. Without a boundary React throws.',
            'React.lazy splits COMPONENTS. The bundler (Vite/webpack) does the actual splitting, keyed off the dynamic import.',
            'Route-level splitting is the highest-value place to start: users navigate between pages, so each page is a natural chunk. Every page in this app is split that way.',
            'Do not lazy-load everything - each chunk is another network round trip. Split by feature, and keep the shell plus the first screen eager.',
            'Suspense boundaries can be nested, so a small widget can show its own spinner while the rest of the page stays visible.',
            'Preloading is the natural follow-up: start the import on hover or on idle so the chunk is already cached when the user clicks.',
            'React 18+ also supports lazy-loading data with Suspense, not just components - that is what frameworks like Next.js and Remix build on.',
          ]}
        />
      }
    >
      <Section title="Load it on demand">
        <p className="muted">
          Open your browser's Network tab, then click. A new JavaScript chunk is requested before the
          widget appears.
        </p>

        <div className="row" style={{ marginBottom: '.8rem' }}>
          <button className="primary" onClick={() => setShowWidget(true)} disabled={showWidget}>
            {showWidget ? 'HeavyWidget is loaded' : 'Load HeavyWidget'}
          </button>
          <button onClick={() => setShowWidget(false)} disabled={!showWidget}>
            Remove it
          </button>
        </div>

        {showWidget ? (
          // This boundary has its own fallback, so only this box shows the spinner.
          <Suspense
            fallback={
              <div className="fallback">
                <span className="spinner" /> downloading the HeavyWidget chunk&hellip;
              </div>
            }
          >
            <HeavyWidget />
          </Suspense>
        ) : (
          <div className="fallback">Not loaded. The chunk has not been requested yet.</div>
        )}
      </Section>

      <Section title="The code">
        <CodeBlock
          label="1. Lazy-load the component"
          code={`// A dynamic import instead of a static one.
const HeavyWidget = lazy(() => import('./HeavyWidget'));

// The module must export the component as the default:
//   export default function HeavyWidget() { ... }`}
        />
        <CodeBlock
          label="2. Wrap it in a Suspense boundary"
          code={`{showWidget && (
  <Suspense fallback={<Spinner />}>
    <HeavyWidget />
  </Suspense>
)}`}
        />
        <CodeBlock
          label="3. The highest-value place: the route table"
          code={`// src/app/routes.tsx - every page is its own chunk
const StateDemo = lazy(() => import('../concepts/05-state/StateDemo'));

{ path: 'state', element: <StateDemo /> }`}
        />
      </Section>

      <Section title="Named exports need one extra step">
        <p className="muted">
          React.lazy expects a default export. For a module that only has a named export, map it:
        </p>
        <CodeBlock
          code={`// HeavyWidget.tsx has:  export function HeavyWidget() { ... }

const HeavyWidget = lazy(() =>
  import('./HeavyWidget').then((module) => ({ default: module.HeavyWidget })),
);`}
        />
        <Note>
          <strong>What the bundler does:</strong> it sees the dynamic <code className="inline">import()</code>,
          puts that module and everything only it needs into a separate file, and rewrites the call to
          fetch it. Vite names the chunks after the file - look for{' '}
          <code className="inline">HeavyWidget-*.js</code> in a production build.
        </Note>
      </Section>

      <Section title="Preloading, so the wait disappears">
        <p className="muted">
          The user should not pay the download cost at the moment they click. Warm the cache first:
        </p>
        <CodeBlock
          code={`// Start the import when the pointer touches the link...
<button onMouseEnter={() => import('./HeavyWidget')} onClick={() => setShow(true)}>
  Open the dashboard
</button>

// ...or when the browser is idle.
useEffect(() => {
  const id = window.setTimeout(() => void import('./HeavyWidget'), 3000);
  return () => window.clearTimeout(id);
}, []);`}
        />
      </Section>
    </ConceptPage>
  );
}
