import { useEffect, useRef, useState } from 'react';
import { ConceptPage, CodeBlock, Note, QAList, Section } from '../../components/ConceptPage';

/**
 * CONCEPT 11 - LIFECYCLE & SIDE EFFECTS.
 *
 * React has no "mounted" and "unmounted" callbacks. Instead you describe WHEN an
 * effect should run, and React handles the rest:
 *
 *   useEffect(fn)            -> after EVERY render
 *   useEffect(fn, [])        -> once, after the first render (mount)
 *   useEffect(fn, [dep])     -> after the first render and whenever dep changes
 *   return () => { ... }     -> cleanup, before the next run and on unmount
 */
export default function LifecycleDemo() {
  const [events, setEvents] = useState<string[]>([]);
  const [showChild, setShowChild] = useState(true);
  const [inputValue, setInputValue] = useState('');
  const [timerRunning, setTimerRunning] = useState(false);
  const [seconds, setSeconds] = useState(0);

  function record(message: string) {
    setEvents((current) => [`${new Date().toLocaleTimeString()}  ${message}`, ...current].slice(0, 12));
  }

  // 1. An effect with an empty dependency array: runs once, cleans up on unmount.
  useEffect(() => {
    record('parent: mounted (effect ran once)');
    return () => {
      // This runs when the component is removed from the tree.
      console.log('parent unmounted');
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 2. An effect that depends on a value: runs whenever it changes.
  useEffect(() => {
    if (inputValue !== '') {
      record(`parent: inputValue changed to "${inputValue}"`);
    }
  }, [inputValue]);

  // 3. The timer pattern - the canonical example of cleanup.
  useEffect(() => {
    if (!timerRunning) return;

    record('timer: started');
    const id = window.setInterval(() => setSeconds((value) => value + 1), 1000);

    // Cleanup: without this, every start would leave another interval running.
    return () => {
      window.clearInterval(id);
      record('timer: stopped (cleanup ran)');
    };
  }, [timerRunning]);

  return (
    <ConceptPage
      number={11}
      title="Lifecycle & Side Effects"
      lead="useEffect is how a component talks to the outside world - timers, subscriptions, network calls, manual DOM work - and how it cleans up after itself."
      whyItMatters={
        <>
          <p>
            Rendering must stay pure: a component should just compute what the UI looks like. Anything
            that reaches outside - a timer, a WebSocket, a fetch, a global event listener - is a side
            effect, and side effects need a defined moment to start and a defined moment to stop.
          </p>
          <p>
            The cleanup half is the part that separates working code from leaking code. An interval or a
            subscription that is never cleared keeps running after the component is gone: it holds memory,
            fires on state that no longer exists, and multiplies every time the user navigates back.
          </p>
        </>
      }
      interview={
        <QAList
          items={[
            'There is no mount/unmount callback. useEffect with [] runs on mount; the function it RETURNS is the cleanup, which runs on unmount and before every re-run.',
            'The dependency array is not "when to run" so much as "what this effect reads". Every value from the component that the effect uses belongs in it.',
            'An empty array means "this effect reads nothing from the render", which is why it runs exactly once.',
            'Omit the array and the effect runs after every render - usually a bug, and the cause of infinite loops when the effect sets state.',
            'Cleanup runs before the effect runs again, not only on unmount. That is what makes the timer example correct.',
            'StrictMode in development intentionally mounts, unmounts and remounts your components to surface missing cleanup. If your effect breaks in dev but not in production, the cleanup is the problem.',
            'Different concerns belong in different effects. One giant effect with six dependencies is impossible to reason about.',
          ]}
        />
      }
    >
      <Section title="Mount, update and unmount">
        <div className="row" style={{ marginBottom: '.6rem' }}>
          <button className="primary" onClick={() => setShowChild((value) => !value)}>
            {showChild ? 'Unmount' : 'Mount'} the child
          </button>
          <button onClick={() => setEvents([])}>Clear log</button>
        </div>

        <p className="muted">
          The child logs its own mount, every prop change, and its unmount. Toggle it and watch the order.
        </p>

        {showChild ? <Child onLog={record} /> : <p className="muted">The child is not in the tree.</p>}

        <div className="log" style={{ marginTop: '.6rem' }}>
          {events.length === 0 ? (
            <div className="muted">No lifecycle events yet.</div>
          ) : (
            events.map((event, index) => <div key={index}>{event}</div>)
          )}
        </div>
      </Section>

      <Section title="The timer - cleanup in action">
        <div className="row">
          <button className={timerRunning ? 'danger' : 'primary'} onClick={() => setTimerRunning((v) => !v)}>
            {timerRunning ? 'Stop the timer' : 'Start the timer'}
          </button>
          <span className="badge badge--react">{seconds}s</span>
          <button onClick={() => setSeconds(0)}>reset</button>
        </div>

        <CodeBlock
          code={`useEffect(() => {
  if (!running) return;

  const id = setInterval(() => setSeconds((s) => s + 1), 1000);

  // This cleanup is the whole point:
  //   - it stops the interval when the user turns it off,
  //   - and again if the component unmounts while it is running.
  return () => clearInterval(id);
}, [running]);`}
        />
        <Note variant="warn">
          Comment out that <code className="inline">return</code> and the counter starts racing as soon as
          you toggle the timer a few times - you now have several intervals writing to the same state.
        </Note>
      </Section>

      <Section title="A dependency that changes">
        <label className="field" style={{ maxWidth: 320 }}>
          <span>Type something - an effect watching this value logs each change</span>
          <input type="text" value={inputValue} onChange={(event) => setInputValue(event.target.value)} />
        </label>
        <CodeBlock
          code={`useEffect(() => {
  console.log('inputValue is now', inputValue);
}, [inputValue]);   // <- runs after every change to inputValue`}
        />
      </Section>

      <Section title="The three shapes, and the classic bugs">
        <table className="grid">
          <thead>
            <tr>
              <th>Dependencies</th>
              <th>Runs</th>
              <th>Typical use</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="mono">[a, b]</td>
              <td>on mount, and when a or b changes</td>
              <td>fetch when an id changes</td>
            </tr>
            <tr>
              <td className="mono">[]</td>
              <td>once, on mount</td>
              <td>a one-off subscription or an initial load</td>
            </tr>
            <tr>
              <td className="mono">(no array)</td>
              <td>after every render</td>
              <td>almost never - this is how loops start</td>
            </tr>
          </tbody>
        </table>

        <CodeBlock
          label="Infinite loop"
          code={`// Every render sets state -> which causes a render -> which sets state...
useEffect(() => {
  setCount(count + 1);
});   // no dependency array`}
        />

        <CodeBlock
          label="Missing cleanup"
          code={`// Leaks: the listener survives the component and keeps firing.
useEffect(() => {
  window.addEventListener('resize', onResize);
}, []);

// Fixed
useEffect(() => {
  window.addEventListener('resize', onResize);
  return () => window.removeEventListener('resize', onResize);
}, []);`}
        />
      </Section>
    </ConceptPage>
  );
}

/** A child whose whole purpose is to report its lifecycle. */
function Child({ onLog }: { onLog: (message: string) => void }) {
  const [tick, setTick] = useState(0);
  const mountedAt = useRef(new Date().toLocaleTimeString());

  useEffect(() => {
    onLog(`child: mounted at ${mountedAt.current}`);
    return () => onLog('child: unmounted (cleanup ran)');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (tick > 0) onLog(`child: tick changed to ${tick}`);
  }, [tick, onLog]);

  return (
    <div className="panel panel--soft" style={{ margin: 0 }}>
      <span className="badge badge--ok">child is mounted</span>
      <p className="muted" style={{ margin: '.4rem 0 .6rem', fontSize: '.85rem' }}>
        mounted at {mountedAt.current}
      </p>
      <button onClick={() => setTick((value) => value + 1)}>tick = {tick}</button>
    </div>
  );
}
