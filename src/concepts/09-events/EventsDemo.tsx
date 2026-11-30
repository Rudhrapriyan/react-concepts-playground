import { useState } from 'react';
import { ConceptPage, CodeBlock, Note, QAList, Section } from '../../components/ConceptPage';

/**
 * CONCEPT 9 - EVENT HANDLING.
 *
 * React events look like DOM events but are actually React's own synthetic
 * events: same API, normalised across browsers, and attached through React's
 * single root listener rather than one listener per element.
 */
export default function EventsDemo() {
  const [log, setLog] = useState<string[]>([]);
  const [text, setText] = useState('');
  const [submitted, setSubmitted] = useState('(nothing submitted)');
  const [outerCount, setOuterCount] = useState(0);
  const [innerCount, setInnerCount] = useState(0);

  function add(line: string) {
    setLog((current) => [`${new Date().toLocaleTimeString()}  ${line}`, ...current].slice(0, 9));
  }

  return (
    <ConceptPage
      number={9}
      title="Event Handling"
      lead="Handle user actions with props like onClick, onChange and onSubmit. Handlers are just functions you pass in - React calls them with a synthetic event object."
      whyItMatters={
        <>
          <p>
            Events are how the UI talks back. Without them a component can only display; with them it
            becomes interactive - and the pattern is always the same: a handler updates state, state
            changes, React re-renders.
          </p>
          <p>
            React's synthetic events matter for a practical reason: they behave identically in every
            browser, so you stop writing compatibility shims, and they plug into React's batching, so
            several state updates inside one handler cause one re-render instead of five.
          </p>
        </>
      }
      interview={
        <QAList
          items={[
            'React events are camelCase props (onClick, onChange, onSubmit), not addEventListener calls. You attach them in JSX and React manages the listener.',
            'They are synthetic events: React wraps the native event in a normalised object. Same API everywhere, and updates inside one handler are batched.',
            'Pass a function, do not call it: onClick={handleClick}, not onClick={handleClick()}. For arguments use an arrow: onClick={() => remove(id)}.',
            'The event object still has what you need - e.preventDefault() to stop a form reloading, e.stopPropagation() to stop bubbling, e.target for the element.',
            'React 17+ attaches listeners to the root container rather than document, and event pooling was removed - you can safely read the event asynchronously.',
            'Prefer controlled inputs (value + onChange) over reading e.target.value in a submit handler; it keeps one source of truth.',
            'Handlers declared inline get a new identity every render. That is fine for plain elements, but wrap in useCallback before passing down to a memoised child.',
          ]}
        />
      }
    >
      <Section title="A form: submit, change, key and focus events">
        <form
          onSubmit={(event) => {
            event.preventDefault(); // stop the browser navigating
            setSubmitted(text.trim() || '(empty)');
            add(`submit "${text}"`);
          }}
        >
          <label className="field">
            <span>Type, then press Enter</span>
            <input
              type="text"
              value={text}
              onChange={(event) => {
                setText(event.target.value);
                add(`change -> "${event.target.value}"`);
              }}
              onKeyDown={(event) => {
                if (event.key === 'Enter') add('keydown: Enter');
                if (event.key === 'Escape') {
                  setText('');
                  add('keydown: Escape (cleared)');
                }
              }}
              onFocus={() => add('focus')}
              onBlur={() => add('blur')}
            />
          </label>
          <div className="row">
            <button className="primary" type="submit">
              Submit
            </button>
            <button type="button" onClick={() => setText('')}>
              Clear
            </button>
            <button type="button" onClick={() => setLog([])}>
              Clear log
            </button>
          </div>
        </form>

        <p style={{ marginTop: '.6rem' }}>
          Submitted: <span className="mono">{submitted}</span>
        </p>

        <div className="log" style={{ marginTop: '.5rem' }}>
          {log.length === 0 ? <div className="muted">No events yet.</div> : log.map((line, index) => <div key={index}>{line}</div>)}
        </div>
      </Section>

      <Section title="Mouse events and propagation">
        <p className="muted">
          Click the inner button and then the outer box. Both counters increment for the inner click,
          because the event bubbles up.
        </p>

        <div
          className="panel panel--soft"
          style={{ margin: 0, cursor: 'pointer' }}
          onClick={() => {
            setOuterCount((value) => value + 1);
            add('outer onClick (bubbled)');
          }}
        >
          <p style={{ margin: '0 0 .5rem' }}>
            Outer box - clicked {outerCount} time(s)
          </p>
          <button
            className="primary"
            onClick={(event) => {
              // Uncomment the next line to stop the event reaching the outer box.
              // event.stopPropagation();
              setInnerCount((value) => value + 1);
              add(`inner onClick at (${event.clientX}, ${event.clientY})`);
            }}
          >
            Inner button - clicked {innerCount} time(s)
          </button>
        </div>
      </Section>

      <Section title="The handler patterns">
        <CodeBlock
          code={`// 1. A named handler - easiest to read, and stable enough
function handleClick() { setCount((c) => c + 1); }
<button onClick={handleClick}>Add</button>

// 2. With an argument - wrap in an arrow, or it runs during render
<button onClick={() => remove(id)}>Remove</button>

// 3. Reading the event
function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
  setName(e.target.value);
}

// 4. Stopping default behaviour (forms!) and propagation
function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
  e.preventDefault();
  e.stopPropagation();
}

// 5. Keyboard shortcuts
function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
  if (e.key === 'Enter') submit();
  if (e.key === 'Escape') cancel();
}`}
        />
        <Note>
          <strong>TypeScript tip:</strong> the event types are{' '}
          <code className="inline">React.ChangeEvent&lt;HTMLInputElement&gt;</code>,{' '}
          <code className="inline">React.MouseEvent</code>,{' '}
          <code className="inline">React.FormEvent&lt;HTMLFormElement&gt;</code>,{' '}
          <code className="inline">React.KeyboardEvent</code>. Writing{' '}
          <code className="inline">(event)</code> inline usually lets TypeScript infer the right one.
        </Note>
      </Section>
    </ConceptPage>
  );
}
