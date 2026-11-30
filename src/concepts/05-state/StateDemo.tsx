import { useState } from 'react';
import { ConceptPage, CodeBlock, Note, QAList, Section } from '../../components/ConceptPage';

interface Task {
  id: number;
  title: string;
  done: boolean;
}

/**
 * CONCEPT 5 - STATE.
 *
 * State is data a component owns and remembers between renders. Changing it is
 * what makes React render again. useState is the simplest way to add it.
 */
export default function StateDemo() {
  const [count, setCount] = useState(0);
  const [profile, setProfile] = useState({ name: 'Vishnu', role: 'Engineer' });
  const [tasks, setTasks] = useState<Task[]>([
    { id: 1, title: 'Learn useState', done: true },
    { id: 2, title: 'Learn immutability', done: false },
  ]);

  const [naive, setNaive] = useState(0);
  const [correct, setCorrect] = useState(0);

  const [delayed, setDelayed] = useState(0);
  const [message, setMessage] = useState('(nothing yet)');

  /** Three updates, but all three read the SAME stale value. */
  function incrementNaive() {
    setNaive(naive + 1);
    setNaive(naive + 1);
    setNaive(naive + 1);
  }

  /** Functional updates read the value React is about to apply. */
  function incrementCorrect() {
    setCorrect((value) => value + 1);
    setCorrect((value) => value + 1);
    setCorrect((value) => value + 1);
  }

  /** Demonstrates the stale-closure problem: the callback captured an old value. */
  function showDelayed() {
    window.setTimeout(() => {
      setMessage(`I captured delayed = ${delayed} at click time`);
    }, 1500);
  }

  const openTasks = tasks.filter((task) => !task.done).length;

  return (
    <ConceptPage
      number={5}
      title="State"
      lead="State is data owned by a component that survives re-renders. Updating it is what causes React to render again. useState is the hook you reach for first."
      whyItMatters={
        <>
          <p>
            A plain variable would not work: React calls your component function again on every render,
            so a local variable is recreated from scratch each time. State is React's way of remembering
            a value between those calls.
          </p>
          <p>
            The other half is immutability. React compares state by reference to decide whether anything
            changed. If you mutate an array in place, the reference is the same, React sees no change,
            and your UI silently does not update. That is the single most common React bug.
          </p>
        </>
      }
      interview={
        <QAList
          items={[
            'useState returns a pair: the current value and a setter. Calling the setter schedules a re-render - it does not change the variable immediately.',
            'State updates are batched and asynchronous. Reading the value right after calling the setter gives you the OLD value.',
            'Use the functional form (setCount(c => c + 1)) whenever the new value depends on the old one, especially when updating several times in a row.',
            'Never mutate state. Create new objects and arrays: setTasks([...tasks, task]), setUser({ ...user, name }).',
            'State is local to the component instance. Two <Counter /> components have two independent counters. Sharing needs lifting up, Context, or a store.',
            'useState is for values that affect rendering. Values that do not (a timer id, a DOM node) belong in useRef, which does not trigger a re-render.',
            'Derive what you can. openTasks below is calculated during render from tasks - it is not extra state that has to be kept in sync.',
          ]}
        />
      }
    >
      <Section title="A number, an object and an array">
        <div className="row" style={{ marginBottom: '.8rem' }}>
          <button className="primary" onClick={() => setCount((c) => c + 1)}>
            count = {count}
          </button>
          <button onClick={() => setCount(0)}>reset</button>
        </div>

        <div className="row" style={{ marginBottom: '.8rem' }}>
          <button
            onClick={() =>
              setProfile((current) => ({
                ...current,
                role: current.role === 'Engineer' ? 'Tech lead' : 'Engineer',
              }))
            }
          >
            Toggle role
          </button>
          <span className="mono">
            {profile.name} - {profile.role}
          </span>
        </div>

        <div>
          <button
            onClick={() =>
              setTasks((current) => [
                ...current,
                { id: Date.now(), title: `Task ${current.length + 1}`, done: false },
              ])
            }
          >
            Add task
          </button>{' '}
          <span className="badge badge--react">{openTasks} open</span>
        </div>

        <ul className="tight" style={{ marginTop: '.6rem' }}>
          {tasks.map((task) => (
            <li key={task.id}>
              <label style={{ display: 'inline-flex', gap: '.4rem', alignItems: 'center' }}>
                <input
                  type="checkbox"
                  checked={task.done}
                  style={{ width: 'auto' }}
                  onChange={() =>
                    setTasks((current) =>
                      current.map((t) => (t.id === task.id ? { ...t, done: !t.done } : t)),
                    )
                  }
                />
                <span style={{ textDecoration: task.done ? 'line-through' : 'none' }}>
                  {task.title}
                </span>
              </label>{' '}
              <button
                className="ghost"
                onClick={() => setTasks((current) => current.filter((t) => t.id !== task.id))}
              >
                remove
              </button>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="The stale-value trap">
        <p className="muted">
          Both buttons below try to add 3. Click each and watch what actually happens.
        </p>
        <div className="row">
          <button onClick={incrementNaive}>naive: setNaive(naive + 1) x3</button>
          <span className="badge badge--warn">naive = {naive}</span>
        </div>
        <div className="row" style={{ marginTop: '.5rem' }}>
          <button onClick={incrementCorrect}>correct: setCorrect(c =&gt; c + 1) x3</button>
          <span className="badge badge--ok">correct = {correct}</span>
        </div>

        <CodeBlock
          code={`// WRONG: all three read the same value from this render, so the last one wins.
setNaive(naive + 1);
setNaive(naive + 1);
setNaive(naive + 1);   // +1 overall

// RIGHT: React feeds the previous result into the next updater.
setCorrect((c) => c + 1);
setCorrect((c) => c + 1);
setCorrect((c) => c + 1);   // +3`}
        />
      </Section>

      <Section title="State updates are asynchronous">
        <p>
          Read a state value immediately after setting it and you get the old one. Set the value, then
          wait for the next render to observe it:
        </p>
        <div className="row">
          <button onClick={() => setDelayed((d) => d + 1)}>delayed = {delayed}</button>
          <button onClick={showDelayed}>log the value 1.5s later</button>
        </div>
        <p className="mono" style={{ marginTop: '.5rem' }}>
          {message}
        </p>
        <Note variant="warn">
          The timeout captured the value from the render in which the click happened - a{' '}
          <strong>stale closure</strong>. The fix is to depend on the value in an effect, use the
          functional updater, or read from a ref.
        </Note>
      </Section>

      <Section title="Rules of state">
        <table className="grid">
          <thead>
            <tr>
              <th>Do</th>
              <th>Do not</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>setTasks([...tasks, item])</td>
              <td>tasks.push(item)</td>
            </tr>
            <tr>
              <td>setUser({'{'}...user, name{'}'})</td>
              <td>user.name = 'x'</td>
            </tr>
            <tr>
              <td>setCount(c =&gt; c + 1)</td>
              <td>setCount(count + 1) inside a loop</td>
            </tr>
            <tr>
              <td>Derive values during render</td>
              <td>Store derived values in extra state</td>
            </tr>
            <tr>
              <td>Keep state as small as possible</td>
              <td>Copy props into state</td>
            </tr>
          </tbody>
        </table>
      </Section>
    </ConceptPage>
  );
}
