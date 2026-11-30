import { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ConceptPage, CodeBlock, Note, QAList, Section } from '../../components/ConceptPage';

/**
 * CONCEPT 20 - REACT DOM.
 *
 * react-dom is the renderer: it is the piece that knows how to talk to a
 * browser. react itself is renderer-agnostic, which is why react-native can
 * reuse the same component model.
 *
 * The three things react-dom actually gives you:
 *   1. createRoot  - attach React to a DOM element (see src/main.tsx)
 *   2. refs        - reach a real DOM node when you must
 *   3. createPortal- render a child somewhere else in the DOM tree
 */
export default function ReactDomDemo() {
  const boxRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [size, setSize] = useState('(not measured yet)');
  const [modalOpen, setModalOpen] = useState(false);

  function measure() {
    const element = boxRef.current;
    if (!element) return;
    const rect = element.getBoundingClientRect();
    setSize(`${Math.round(rect.width)} x ${Math.round(rect.height)} px`);
  }

  return (
    <ConceptPage
      number={20}
      title="React DOM"
      lead="Render React components into the browser DOM. createRoot starts it, refs reach individual nodes, and portals render somewhere else in the tree."
      whyItMatters={
        <>
          <p>
            React deliberately does not expose the DOM. You describe the UI and React applies it, which is
            why you never write <code className="inline">document.createElement</code>. But a handful of
            things genuinely need a real node - focusing an input, measuring an element, integrating a
            non-React charting library, playing a video - and that is what refs are for.
          </p>
          <p>
            Portals solve a different problem: a modal or a tooltip must escape its parent's stacking
            context and CSS overflow, but it should still live inside the component tree so it keeps
            receiving context and props.
          </p>
        </>
      }
      interview={
        <QAList
          items={[
            'react vs react-dom: react holds the component model and the hooks; react-dom is the renderer for the browser. react-native is a different renderer for the same react.',
            'createRoot(element).render(<App />) is the modern entry point (React 18+). It replaced ReactDOM.render and enables concurrent rendering.',
            'A ref gives you the DOM node. Use it for focus, scroll, measurement, or handing the node to a third-party library - not for changing what is displayed.',
            'Never read or write the DOM to change what the user sees. That is React state. If you find yourself setting textContent, stop.',
            'createPortal(children, container) renders into another DOM node while keeping the React tree intact - so context and event bubbling still work as expected.',
            'Callbacks refs and useLayoutEffect exist for measuring before the browser paints, which is what you need for tooltip positioning.',
            'StrictMode double-invokes render and effects in development only. It is not a bug - it is React deliberately stress-testing your cleanup so leaks show up early.',
          ]}
        />
      }
    >
      <Section title="1. Attaching React to the page">
        <p className="muted">
          This is the entire entry point of this app. Everything else is components.
        </p>
        <CodeBlock
          label="src/main.tsx"
          code={`import { createRoot } from 'react-dom/client';

const container = document.getElementById('root');
if (!container) throw new Error('#root is missing');

createRoot(container).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </QueryClientProvider>
  </StrictMode>,
);`}
        />
        <Note>
          <code className="inline">index.html</code> only needs{' '}
          <code className="inline">&lt;div id="root"&gt;&lt;/div&gt;</code>. React owns everything inside
          it.
        </Note>
      </Section>

      <Section title="2. Refs - reaching a real DOM node">
        <p className="muted">
          Focus an input and measure a box. Both are things only the DOM can answer.
        </p>

        <div className="row" style={{ marginBottom: '.6rem' }}>
          <input
            ref={inputRef}
            type="text"
            placeholder="click focus"
            style={{ maxWidth: 220 }}
          />
          <button className="primary" onClick={() => inputRef.current?.focus()}>
            Focus it
          </button>
          <button onClick={() => inputRef.current?.select()}>Select the text</button>
        </div>

        <div
          ref={boxRef}
          className="panel panel--soft"
          style={{ margin: 0, padding: '1rem' }}
        >
          <p style={{ margin: 0 }}>
            This box is measured with <code className="inline">getBoundingClientRect()</code> through a
            ref. Size: <span className="mono">{size}</span>
          </p>
        </div>

        <div className="row" style={{ marginTop: '.6rem' }}>
          <button onClick={measure}>Measure the box</button>
        </div>

        <CodeBlock
          code={`const inputRef = useRef<HTMLInputElement>(null);

<input ref={inputRef} />

// the DOM node is at .current (null before mount)
inputRef.current?.focus();

// measuring
const rect = boxRef.current?.getBoundingClientRect();
console.log(rect?.width, rect?.height);`}
        />
        <Note variant="warn">
          <strong>Do not use a ref to change the UI.</strong> Setting{' '}
          <code className="inline">ref.current.textContent</code> fights React and will be overwritten on
          the next render. Refs are for focus, measurement, scroll and third-party integrations.
        </Note>
      </Section>

      <Section title="3. Portals - render outside the parent">
        <p className="muted">
          This modal is rendered into <code className="inline">document.body</code>, not inside this page -
          yet it still receives context and still bubbles events up the React tree.
        </p>

        <button className="primary" onClick={() => setModalOpen(true)}>
          Open the portal modal
        </button>

        {modalOpen
          ? createPortal(
              <div
                onClick={() => setModalOpen(false)}
                style={{
                  position: 'fixed',
                  inset: 0,
                  background: 'rgba(11,18,32,.55)',
                  display: 'grid',
                  placeItems: 'center',
                  zIndex: 50,
                  padding: '1rem',
                }}
              >
                <div
                  // stopPropagation so clicking inside does not close it
                  onClick={(event) => event.stopPropagation()}
                  style={{
                    background: '#fff',
                    borderRadius: 12,
                    padding: '1.2rem',
                    maxWidth: 460,
                    width: '100%',
                    boxShadow: '0 20px 50px rgba(0,0,0,.3)',
                  }}
                >
                  <h3 style={{ marginTop: 0 }}>I live in document.body</h3>
                  <p className="muted" style={{ fontSize: '.9rem' }}>
                    Right-click and inspect: this markup is not inside the page container. That is how you
                    escape a parent with <code className="inline">overflow: hidden</code> or a low
                    z-index, while keeping the component inside the React tree.
                  </p>
                  <div className="row">
                    <button className="primary" onClick={() => setModalOpen(false)}>
                      Close
                    </button>
                    <span className="muted" style={{ fontSize: '.82rem' }}>
                      Escape key, click outside, or the button all close it.
                    </span>
                  </div>
                </div>
              </div>,
              document.body,
            )
          : null}

        <CodeBlock
          code={`import { createPortal } from 'react-dom';

{open && createPortal(
  <div className="modal">
    <p>Rendered into document.body</p>
  </div>,
  document.body,   // the container to render into
)}`}
        />
      </Section>

      <Section title="StrictMode, and why your effect runs twice">
        <p className="muted">
          This app is wrapped in <code className="inline">&lt;StrictMode&gt;</code>. In development, React
          mounts, unmounts and remounts every component once, on purpose.
        </p>
        <CodeBlock
          code={`<StrictMode>
  <App />
</StrictMode>

// Development only. On mount React will:
//   1. run your effect
//   2. run the cleanup
//   3. run the effect again
//
// If that breaks something, the cleanup is missing or wrong.
// StrictMode never does this in a production build.`}
        />
        <Note>
          This is a feature, not a nuisance. It is React deliberately surfacing the leaks - a subscription
          that is never removed, a timer that is never cleared - that would otherwise only show up as a
          slow memory climb months later.
        </Note>
      </Section>
    </ConceptPage>
  );
}
