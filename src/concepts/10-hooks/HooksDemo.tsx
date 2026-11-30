import { useCallback, useMemo, useRef, useState } from 'react';
import { ConceptPage, CodeBlock, Note, QAList, Section } from '../../components/ConceptPage';

/**
 * CONCEPT 10 - HOOKS.
 *
 * Hooks are functions that let a component use React features - state, effects,
 * refs, context - without a class. They are why function components replaced
 * class components.
 */
export default function HooksDemo() {
  const [count, setCount] = useState(0);
  const [items, setItems] = useState<number[]>([5, 3, 9, 1]);

  // useRef: a mutable box that survives renders WITHOUT causing one when it changes.
  // Read it in handlers and effects - reading it during render is a rule violation,
  // because React cannot know the render output depends on it.
  const inputRef = useRef<HTMLInputElement>(null);
  const [refRead, setRefRead] = useState('(nothing read yet)');

  // useMemo: cache the result of an expensive calculation.
  const stats = useMemo(() => {
    const sorted = [...items].sort((a, b) => a - b);
    const total = sorted.reduce((sum, value) => sum + value, 0);
    return { min: sorted[0] ?? 0, max: sorted[sorted.length - 1] ?? 0, total };
  }, [items]);

  // useCallback: keep a function's identity stable between renders.
  const addRandom = useCallback(() => {
    setItems((current) => [...current, Math.floor(Math.random() * 100)]);
  }, []);

  return (
    <ConceptPage
      number={10}
      title="Hooks"
      lead="Functions that give a component superpowers: useState for memory, useEffect for side effects, useRef for values that should not trigger renders, useMemo and useCallback for performance."
      whyItMatters={
        <>
          <p>
            Before hooks, sharing stateful logic meant higher-order components and render props - layers
            of indirection that made the component tree hard to read. Hooks let you extract that logic
            into a plain function (a custom hook) and call it, which is why the same data-fetching or
            form logic can be reused without touching the tree.
          </p>
          <p>
            They also removed a whole class of bugs by getting rid of <code className="inline">this</code>:
            no more binding handlers in the constructor, no more reading a stale{' '}
            <code className="inline">this.state</code>.
          </p>
        </>
      }
      interview={
        <QAList
          items={[
            'The rules: only call hooks at the top level of a component or another hook - never inside a condition, a loop or a nested function. And only from React functions.',
            'Why the rules exist: React matches hooks to state by CALL ORDER. A conditional hook shifts the order and state lands on the wrong hook.',
            'useState - memory. useRef - a mutable box that does NOT trigger a re-render, used for DOM nodes and timers. useEffect - run side effects after render. useMemo - cache a value. useCallback - cache a function identity. useContext - read context. useReducer - state with actions.',
            'useMemo and useCallback are performance tools, not correctness tools. Add them when you can point at the re-render or the expensive calculation they fix.',
            'Do not put everything in one useEffect. Separate effects by concern so each has its own dependencies and its own cleanup.',
            'useRef gives you the same object on every render, so it is the standard place for a timer id, a previous value, or a DOM node you need to focus.',
          ]}
        />
      }
    >
      <Section title="useRef - a value that does not cause a render">
        <div className="row">
          <button className="primary" onClick={() => setCount((value) => value + 1)}>
            count = {count}
          </button>
          <button onClick={() => inputRef.current?.focus()}>Focus the input (via ref)</button>
          <button onClick={() => setRefRead(inputRef.current?.value || '(empty)')}>
            Read the input's value via the ref
          </button>
        </div>
        <p style={{ marginTop: '.6rem' }}>
          <input ref={inputRef} type="text" placeholder="type here, then read it" style={{ maxWidth: 260 }} />
        </p>
        <dl className="kv">
          <dt>value read through the ref</dt>
          <dd className="mono">{refRead}</dd>
          <dt>why a ref?</dt>
          <dd className="muted">
            it is the same object on every render, it survives re-renders, and changing it never
            schedules one - which is exactly what you want for a DOM node, a timer id or a previous
            value.
          </dd>
        </dl>
      </Section>

      <Section title="useMemo - cache an expensive calculation">
        <div className="row" style={{ marginBottom: '.6rem' }}>
          <button onClick={addRandom}>Add a random number</button>
          <button onClick={() => setItems([])}>Clear</button>
          <button onClick={() => setItems([5, 3, 9, 1])}>Reset</button>
        </div>

        <dl className="kv">
          <dt>items</dt>
          <dd className="mono">[{items.join(', ')}]</dd>
          <dt>min / max / total</dt>
          <dd className="mono">
            {stats.min} / {stats.max} / {stats.total}
          </dd>
        </dl>

        <CodeBlock
          code={`const stats = useMemo(() => {
  const sorted = [...items].sort((a, b) => a - b);
  return { min: sorted[0], max: sorted.at(-1), total: sorted.reduce((s, v) => s + v, 0) };
}, [items]);   // recompute ONLY when items changes`}
        />
        <Note variant="warn">
          <strong>Do not reach for useMemo by default.</strong> Sorting four numbers is not expensive. Memo
          the calculation you can measure, and remember that{' '}
          <code className="inline">useMemo</code> itself costs a little on every render.
        </Note>
      </Section>

      <Section title="useCallback - keep a function identity stable">
        <p className="muted">
          <code className="inline">addRandom</code> is wrapped in useCallback, so the same function
          reference is passed down on every render. That matters when the child is wrapped in{' '}
          <code className="inline">React.memo</code>: a new function identity would make the memo useless.
        </p>
        <CodeBlock
          code={`const addRandom = useCallback(() => {
  setItems((current) => [...current, Math.random()]);
}, []);   // no dependencies -> the identity never changes

// Without useCallback this is a NEW function on every render, so
// <Child onAdd={addRandom} /> re-renders even if it is memoised.`}
        />
      </Section>

      <Section title="The hooks you will use">
        <table className="grid">
          <thead>
            <tr>
              <th>Hook</th>
              <th>What it gives you</th>
              <th>Triggers a re-render?</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="mono">useState</td>
              <td>a value the component remembers</td>
              <td>yes</td>
            </tr>
            <tr>
              <td className="mono">useReducer</td>
              <td>state driven by dispatched actions - good for complex transitions</td>
              <td>yes</td>
            </tr>
            <tr>
              <td className="mono">useRef</td>
              <td>a mutable box, or a DOM node</td>
              <td>no</td>
            </tr>
            <tr>
              <td className="mono">useEffect</td>
              <td>run side effects after render, with cleanup</td>
              <td>only if it sets state</td>
            </tr>
            <tr>
              <td className="mono">useMemo</td>
              <td>a cached value</td>
              <td>no</td>
            </tr>
            <tr>
              <td className="mono">useCallback</td>
              <td>a cached function</td>
              <td>no</td>
            </tr>
            <tr>
              <td className="mono">useContext</td>
              <td>the nearest context value</td>
              <td>yes, when the value changes</td>
            </tr>
            <tr>
              <td className="mono">useId</td>
              <td>a stable id, for label/input pairs</td>
              <td>no</td>
            </tr>
          </tbody>
        </table>

        <Note variant="warn">
          <strong>The rules of hooks.</strong> Call them only at the top level, and only from a component
          or another hook. React identifies each hook by the order it was called, so a hook inside an{' '}
          <code className="inline">if</code> breaks every hook after it.
        </Note>
      </Section>
    </ConceptPage>
  );
}
