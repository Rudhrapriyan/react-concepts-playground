import { useState } from 'react';
import { ConceptPage, CodeBlock, Note, QAList, Section } from '../../components/ConceptPage';

/**
 * CONCEPT 6 - DATA BINDING.
 *
 * React binds in one direction: state goes into the UI with {}, and user input
 * comes back through event handlers. Put the two together and you get what
 * other frameworks call "two-way binding" - but React does it explicitly.
 */
export default function DataBindingDemo() {
  // Controlled input: the value lives in state, React is the source of truth.
  const [name, setName] = useState('Vishnu');
  const [email, setEmail] = useState('vishnu@example.com');
  const [subscribe, setSubscribe] = useState(true);
  const [plan, setPlan] = useState('pro');

  // Uncontrolled: the DOM holds the value, we read it when we need it.
  const [uncontrolledValue, setUncontrolledValue] = useState('(nothing read yet)');

  // Derived values - computed during render, not stored in state.
  const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const summary = `${name.trim() || 'anonymous'} (${plan})`;

  return (
    <ConceptPage
      number={6}
      title="Data Binding"
      lead="Display data with curly braces, and update it through event handlers. React has no magic two-way binding - a controlled input is just a value plus an onChange, wired together."
      whyItMatters={
        <>
          <p>
            With a controlled input, the value in state <em>is</em> what the user sees. That means you
            can validate as they type, disable a submit button, reformat a phone number, or reset the
            whole form - all by setting state. The DOM never holds a value you do not know about.
          </p>
          <p>
            The cost is a little more code per field. The benefit is that your UI and your data can never
            disagree, which is exactly the class of bug that manual DOM reading creates.
          </p>
        </>
      }
      interview={
        <QAList
          items={[
            'React is one-way by default: state -> UI with {}, UI -> state with event handlers. "Two-way binding" is just value + onChange on the same state.',
            'A controlled input takes value and onChange. An uncontrolled input takes defaultValue and is read with a ref (or FormData) when you need it.',
            'Controlled is the default choice: instant validation, conditional enabling, formatting, easy resets. Uncontrolled is lighter for big forms or file inputs.',
            'Never store a value in state that you can compute from other state - derive it during render, like isValidEmail above.',
            'onChange in React fires on every keystroke, unlike the native change event which fires on blur. That is what makes live validation possible.',
            'value without onChange makes a read-only field. If a field will not let you type, that is almost always the cause.',
          ]}
        />
      }
    >
      <Section title="Controlled inputs">
        <p className="muted">
          Every field below is controlled - the displayed value comes from state, and typing calls a
          setter.
        </p>

        <label className="field">
          <span>Name</span>
          <input type="text" value={name} onChange={(event) => setName(event.target.value)} />
        </label>

        <label className="field">
          <span>Email</span>
          <input
            type="email"
            value={email}
            aria-invalid={!isValidEmail}
            onChange={(event) => setEmail(event.target.value)}
          />
          {!isValidEmail ? <span className="error">That does not look like an email.</span> : null}
        </label>

        <div className="row" style={{ marginBottom: '.6rem' }}>
          <label style={{ display: 'inline-flex', gap: '.4rem', alignItems: 'center' }}>
            <input
              type="checkbox"
              checked={subscribe}
              style={{ width: 'auto' }}
              onChange={(event) => setSubscribe(event.target.checked)}
            />
            Subscribe to the newsletter
          </label>
        </div>

        <label className="field" style={{ maxWidth: 220 }}>
          <span>Plan</span>
          <select value={plan} onChange={(event) => setPlan(event.target.value)}>
            <option value="free">Free</option>
            <option value="pro">Pro</option>
            <option value="team">Team</option>
          </select>
        </label>

        <dl className="kv">
          <dt>name</dt>
          <dd className="mono">{name}</dd>
          <dt>email</dt>
          <dd className="mono">{email}</dd>
          <dt>subscribe</dt>
          <dd className="mono">{String(subscribe)}</dd>
          <dt>plan</dt>
          <dd className="mono">{plan}</dd>
          <dt>summary (derived)</dt>
          <dd className="mono">{summary}</dd>
          <dt>valid?</dt>
          <dd>
            <span className={`badge badge--${isValidEmail ? 'ok' : 'warn'}`}>
              {isValidEmail ? 'valid' : 'invalid'}
            </span>
          </dd>
        </dl>

        <Note>
          <strong>Notice what is missing:</strong> there is no code that reads the input and copies it
          into the page. The state is the page. Change the state and the UI follows.
        </Note>
      </Section>

      <Section title="The pattern, in full">
        <CodeBlock
          code={`const [name, setName] = useState('');

// value  : state -> UI   (the input always shows what state says)
// onChange: UI -> state  (typing pushes the new value back)
<input value={name} onChange={(e) => setName(e.target.value)} />

// checkbox uses checked, not value
<input type="checkbox" checked={ok} onChange={(e) => setOk(e.target.checked)} />`}
        />
        <p className="muted" style={{ marginTop: '.6rem' }}>
          For many fields, one state object keeps things tidy:
        </p>
        <CodeBlock
          code={`const [form, setForm] = useState({ name: '', email: '' });

function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
  const { name, value } = e.target;
  setForm((current) => ({ ...current, [name]: value })); // computed key
}

<input name="name" value={form.name} onChange={handleChange} />`}
        />
      </Section>

      <Section title="Uncontrolled, when you do not need to watch every keystroke">
        <p className="muted">
          The DOM keeps the value; you read it on demand with a ref. Less code, but no live validation.
        </p>
        <div className="row">
          <input
            type="text"
            placeholder="type, then click read"
            id="uncontrolled-demo"
            style={{ maxWidth: 240 }}
          />
          <button
            onClick={() => {
              const element = document.getElementById('uncontrolled-demo') as HTMLInputElement | null;
              setUncontrolledValue(element?.value ?? '');
            }}
          >
            Read the value
          </button>
        </div>
        <p className="mono" style={{ marginTop: '.5rem' }}>
          read: {uncontrolledValue}
        </p>
      </Section>
    </ConceptPage>
  );
}
