import { useEffect, useRef, useState } from 'react';
import { Subject, debounceTime, distinctUntilChanged, map } from 'rxjs';
import { ConceptPage, CodeBlock, Note, QAList, Section } from '../../components/ConceptPage';

/**
 * CONCEPT 19 - RXJS & OBSERVABLES.
 *
 * RxJS is a library for composing streams of events over time. Angular ships it
 * as part of the framework; React does not use it at all. In React you reach for
 * it when a stream is genuinely complex - a WebSocket feed, a drag gesture, a
 * type-ahead that has to debounce and cancel.
 *
 * The integration rule: subscribe inside useEffect and UNSUBSCRIBE in the
 * cleanup. An RxJS subscription that outlives the component is exactly the same
 * leak as a timer that is never cleared.
 */
export default function RxjsDemo() {
  // A Subject is both an observer and an observable: you push values in with
  // next(), and anything subscribed receives them.
  const termSubject = useRef(new Subject<string>());
  const clickSubject = useRef(new Subject<number>());

  const [rawTerm, setRawTerm] = useState('');
  const [debouncedTerm, setDebouncedTerm] = useState('');
  const [clickCount, setClickCount] = useState(0);
  const [settledClicks, setSettledClicks] = useState(0);
  const [streamLog, setStreamLog] = useState<string[]>([]);

  function log(line: string) {
    setStreamLog((current) => [`${new Date().toLocaleTimeString()}  ${line}`, ...current].slice(0, 8));
  }

  // The search pipeline: debounce -> drop repeats -> transform.
  useEffect(() => {
    const subject = termSubject.current;

    const subscription = subject
      .pipe(
        debounceTime(400), // wait for a pause in typing
        distinctUntilChanged(), // ignore "re", "re"
        map((term) => term.trim().toLowerCase()),
      )
      .subscribe((term) => {
        setDebouncedTerm(term);
        log(`search fired for "${term}"`);
      });

    return () => subscription.unsubscribe(); // <- the part people forget
  }, []);

  // A second pipeline: rapid clicks collapsed into one.
  useEffect(() => {
    const subject = clickSubject.current;

    const subscription = subject
      .pipe(debounceTime(500))
      .subscribe((total) => {
        setSettledClicks(total);
        log(`clicks settled at ${total}`);
      });

    return () => subscription.unsubscribe();
  }, []);

  return (
    <ConceptPage
      number={19}
      title="RxJS & Observables"
      lead="Handle reactive data streams when you actually need them. RxJS is optional in React - and knowing when not to use it is as valuable as knowing how."
      whyItMatters={
        <>
          <p>
            Most React state is simple: a value that changes when the user does something. useState
            handles that. But some inputs are streams - hundreds of events per second, from a socket, a
            drag, or a scroll - and they need operators: debounce, throttle, buffer, retry, combine.
          </p>
          <p>
            RxJS gives you those operators as a vocabulary. The trade-off is that a subscription is a
            resource you must clean up, and a stream pipeline is harder to read than a few lines of
            useState. Use it where the stream is real, not by default.
          </p>
        </>
      }
      interview={
        <QAList
          items={[
            'RxJS is not part of React. In Angular it is baked in (HttpClient, forms, router all return Observables); in React you add it only when a stream justifies it.',
            'An Observable is lazy and cancellable - nothing happens until you subscribe, and unsubscribing stops the work. A Promise is eager and cannot be cancelled.',
            'Subject = push values in and out. BehaviorSubject = also replays the current value to new subscribers. ReplaySubject = replays the last N.',
            'In React the integration point is useEffect: subscribe on mount, unsubscribe in the cleanup. Use a ref to keep the Subject stable across renders.',
            'Reach for RxJS when you need debounce, throttle, switchMap-style cancellation, retry with backoff, or merging several event sources. For one value that changes, useState is clearer.',
            'Common interview operators: map, filter, debounceTime, distinctUntilChanged, switchMap, mergeMap, concatMap, combineLatest, takeUntil, catchError.',
            'switchMap vs mergeMap: switchMap cancels the previous inner stream (right for search), mergeMap runs them all in parallel (right for independent writes).',
          ]}
        />
      }
    >
      <Section title="A debounced search pipeline">
        <p className="muted">
          Type quickly. Every keystroke goes into the Subject, but the pipeline only emits after you pause
          - and it drops duplicates.
        </p>
        <label className="field">
          <span>Search term</span>
          <input
            type="text"
            value={rawTerm}
            placeholder="type fast..."
            onChange={(event) => {
              const value = event.target.value;
              setRawTerm(value);
              termSubject.current.next(value); // push into the stream
            }}
          />
        </label>
        <dl className="kv">
          <dt>raw keystrokes</dt>
          <dd className="mono">{rawTerm || '(empty)'}</dd>
          <dt>after debounceTime(400)</dt>
          <dd className="mono">{debouncedTerm || '(nothing yet)'}</dd>
        </dl>

        <CodeBlock
          code={`const term$ = useRef(new Subject<string>());

useEffect(() => {
  const sub = term$.current
    .pipe(
      debounceTime(400),          // wait for a pause
      distinctUntilChanged(),     // drop repeats
      map((t) => t.trim().toLowerCase()),
    )
    .subscribe((term) => search(term));

  return () => sub.unsubscribe();   // essential
}, []);

// from the input
<input onChange={(e) => term$.current.next(e.target.value)} />`}
        />
      </Section>

      <Section title="Collapsing a burst of clicks">
        <div className="row" style={{ marginBottom: '.6rem' }}>
          <button
            className="primary"
            onClick={() => {
              const next = clickCount + 1;
              setClickCount(next);
              clickSubject.current.next(next);
            }}
          >
            Click me fast ({clickCount})
          </button>
          <span className="badge badge--react">settled: {settledClicks}</span>
          <button onClick={() => setStreamLog([])}>Clear log</button>
        </div>

        <p className="muted" style={{ fontSize: '.88rem' }}>
          Click ten times in a second. The stream only emits once, half a second after you stop - that is{' '}
          <code className="inline">debounceTime</code> turning a burst into a single event. Swap it for{' '}
          <code className="inline">throttleTime</code> and you would get one event every 500 ms instead.
        </p>

        <div className="log">
          {streamLog.length === 0 ? (
            <div className="muted">Nothing emitted yet.</div>
          ) : (
            streamLog.map((line, index) => <div key={index}>{line}</div>)
          )}
        </div>
      </Section>

      <Section title="Observable vs Promise">
        <table className="grid">
          <thead>
            <tr>
              <th></th>
              <th>Promise</th>
              <th>Observable</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Values</td>
              <td>exactly one</td>
              <td>zero, one or many</td>
            </tr>
            <tr>
              <td>Starts when</td>
              <td>immediately (eager)</td>
              <td>on subscribe (lazy)</td>
            </tr>
            <tr>
              <td>Cancellable</td>
              <td>no</td>
              <td>yes - unsubscribe</td>
            </tr>
            <tr>
              <td>Operators</td>
              <td>then / catch</td>
              <td>hundreds, composable</td>
            </tr>
            <tr>
              <td>In React</td>
              <td>fetch, async/await, TanStack Query</td>
              <td>WebSockets, gestures, complex event streams</td>
            </tr>
          </tbody>
        </table>

        <Note>
          <strong>An honest recommendation:</strong> for a normal API call,{' '}
          <code className="inline">fetch</code> plus TanStack Query is simpler and better suited to React
          than an Observable. Keep RxJS for the cases where you would otherwise be hand-writing debounce
          and cancellation logic.
        </Note>
      </Section>

      <Section title="Turning a DOM event into a stream">
        <p className="muted">
          RxJS can also wrap the platform, which is where it feels most natural:
        </p>
        <CodeBlock
          code={`import { fromEvent, map, filter, throttleTime } from 'rxjs';

useEffect(() => {
  const sub = fromEvent<KeyboardEvent>(document, 'keydown')
    .pipe(
      filter((e) => e.key === '/'),        // only the "/" key
      throttleTime(300),                   // ignore key repeat
      map(() => 'focus the search box'),
    )
    .subscribe(focusSearch);

  return () => sub.unsubscribe();
}, []);`}
        />
      </Section>
    </ConceptPage>
  );
}
