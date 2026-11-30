import { useRef, useState } from 'react';
import { ConceptPage, CodeBlock, Note, QAList, Section } from '../../components/ConceptPage';

interface FormValues {
  name: string;
  email: string;
  password: string;
  plan: string;
  terms: boolean;
}

type FormErrors = Partial<Record<keyof FormValues, string>>;

const EMPTY: FormValues = { name: '', email: '', password: '', plan: 'free', terms: false };

/**
 * CONCEPT 17 - FORMS.
 *
 * A form in React is just controlled inputs plus a validation function plus a
 * submit handler. There is no form object unless you add a library - and for
 * anything beyond a couple of fields, you probably should.
 */
export default function FormsDemo() {
  const [values, setValues] = useState<FormValues>(EMPTY);
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState<FormValues | null>(null);

  function validate(input: FormValues): FormErrors {
    const next: FormErrors = {};

    if (!input.name.trim()) next.name = 'Name is required.';
    else if (input.name.trim().length < 3) next.name = 'At least 3 characters.';

    if (!input.email.trim()) next.email = 'Email is required.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email)) next.email = 'That is not a valid email.';

    if (input.password.length < 6) next.password = 'At least 6 characters.';
    if (!input.terms) next.terms = 'You must accept the terms.';

    return next;
  }

  const isValid = Object.keys(validate(values)).length === 0;

  function update<K extends keyof FormValues>(key: K, value: FormValues[K]) {
    setValues((current) => {
      const next = { ...current, [key]: value };
      // Re-validate as they type, but only show errors for fields they touched.
      setErrors(validate(next));
      return next;
    });
  }

  function blur(key: keyof FormValues) {
    setTouched((current) => ({ ...current, [key]: true }));
  }

  function showError(key: keyof FormValues) {
    return touched[key] && errors[key] ? errors[key] : null;
  }

  return (
    <ConceptPage
      number={17}
      title="Forms"
      lead="Handle inputs, submission and validation using controlled components. A form is state plus a validation function plus a submit handler."
      whyItMatters={
        <>
          <p>
            Forms are where users put data you cannot afford to get wrong. Controlled inputs give you one
            source of truth, so you can validate as they type, disable the submit button until the form is
            valid, and reset everything by setting one object back to its initial value.
          </p>
          <p>
            The tricky part is never the happy path - it is deciding when to show an error. Showing it
            while someone is still typing their email is hostile; showing it only after they move on is
            the behaviour users expect.
          </p>
        </>
      }
      interview={
        <QAList
          items={[
            'Controlled vs uncontrolled: controlled keeps the value in React state (value + onChange); uncontrolled lets the DOM own it (defaultValue + a ref or FormData).',
            'Validate on submit, then re-validate on change for fields the user has already touched. Never show "invalid email" before they finish typing it.',
            'preventDefault() on submit is essential - otherwise the browser navigates away and the whole app reloads.',
            'Client-side validation is for feedback only. Always validate on the server; the client can be bypassed entirely.',
            'For a few fields, hand-rolled state is fine. Past that, React Hook Form is the usual answer: uncontrolled inputs plus a resolver (Zod/Yup), so you get fewer re-renders and less boilerplate.',
            'Use useId() to generate ids for label/input pairs instead of hardcoding strings, so the same component can be used twice on one page.',
            'Remember accessibility: label tied to input, aria-invalid on error, and the error message announced - not just a red border.',
          ]}
        />
      }
    >
      <Section title="A controlled form with validation">
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            const found = validate(values);
            setErrors(found);
            setTouched({ name: true, email: true, password: true, plan: true, terms: true });
            if (Object.keys(found).length > 0) return;
            setSubmitted(values);
          }}
        >
          <label className="field">
            <span>Name *</span>
            <input
              type="text"
              value={values.name}
              aria-invalid={Boolean(showError('name'))}
              onChange={(event) => update('name', event.target.value)}
              onBlur={() => blur('name')}
            />
            {showError('name') ? <span className="error">{showError('name')}</span> : null}
          </label>

          <label className="field">
            <span>Email *</span>
            <input
              type="email"
              value={values.email}
              aria-invalid={Boolean(showError('email'))}
              onChange={(event) => update('email', event.target.value)}
              onBlur={() => blur('email')}
            />
            {showError('email') ? <span className="error">{showError('email')}</span> : null}
          </label>

          <label className="field">
            <span>Password * (min 6)</span>
            <input
              type="password"
              value={values.password}
              aria-invalid={Boolean(showError('password'))}
              onChange={(event) => update('password', event.target.value)}
              onBlur={() => blur('password')}
            />
            {showError('password') ? <span className="error">{showError('password')}</span> : null}
          </label>

          <label className="field" style={{ maxWidth: 220 }}>
            <span>Plan</span>
            <select value={values.plan} onChange={(event) => update('plan', event.target.value)}>
              <option value="free">Free</option>
              <option value="pro">Pro</option>
              <option value="team">Team</option>
            </select>
          </label>

          <label className="field">
            <span style={{ display: 'inline-flex', gap: '.4rem', alignItems: 'center' }}>
              <input
                type="checkbox"
                checked={values.terms}
                style={{ width: 'auto' }}
                onChange={(event) => update('terms', event.target.checked)}
                onBlur={() => blur('terms')}
              />
              I accept the terms *
            </span>
            {showError('terms') ? <span className="error">{showError('terms')}</span> : null}
          </label>

          <div className="row">
            <button className="primary" type="submit" disabled={!isValid}>
              {isValid ? 'Create account' : 'Fill the form'}
            </button>
            <button
              type="button"
              onClick={() => {
                setValues(EMPTY);
                setErrors({});
                setTouched({});
                setSubmitted(null);
              }}
            >
              Reset
            </button>
            <span className={`badge badge--${isValid ? 'ok' : 'warn'}`}>
              {isValid ? 'valid' : 'invalid'}
            </span>
          </div>
        </form>

        {submitted ? (
          <div className="note note--ok" style={{ marginTop: '.8rem' }}>
            <strong>Submitted.</strong>
            <pre className="code" style={{ marginTop: '.4rem' }}>
              {JSON.stringify(submitted, null, 2)}
            </pre>
          </div>
        ) : null}
      </Section>

      <Section title="The moving parts">
        <CodeBlock
          code={`const [values, setValues] = useState(EMPTY);
const [errors, setErrors] = useState<FormErrors>({});
const [touched, setTouched] = useState<Record<string, boolean>>({});

// one generic updater instead of a setter per field
function update<K extends keyof FormValues>(key: K, value: FormValues[K]) {
  setValues((current) => {
    const next = { ...current, [key]: value };
    setErrors(validate(next));   // validate immediately...
    return next;
  });
}

// ...but only SHOW an error once the field has been touched
const message = touched[key] && errors[key] ? errors[key] : null;`}
        />

        <Note>
          <strong>The pattern that makes forms feel good:</strong> validate on every change, but display
          an error only after <code className="inline">onBlur</code> (or after a submit attempt). The user
          is never shouted at mid-typing, and never submits something invalid.
        </Note>
      </Section>

      <Section title="Uncontrolled, with FormData">
        <p className="muted">
          When you only need the values on submit, let the DOM hold them and read everything at once:
        </p>
        <UncontrolledForm />
        <CodeBlock
          code={`function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
  event.preventDefault();
  const data = new FormData(event.currentTarget);   // no state at all
  const email = data.get('email');
  // ...
}

<form onSubmit={handleSubmit}>
  <input name="email" type="email" required />
</form>`}
        />
      </Section>

      <Section title="When to reach for a library">
        <table className="grid">
          <thead>
            <tr>
              <th>Situation</th>
              <th>Reasonable choice</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>1-5 simple fields</td>
              <td>hand-rolled state, like the form above</td>
            </tr>
            <tr>
              <td>Many fields, arrays of fields, dynamic steps</td>
              <td>React Hook Form (uncontrolled, fewer re-renders)</td>
            </tr>
            <tr>
              <td>Schema shared with the server</td>
              <td>React Hook Form + Zod resolver</td>
            </tr>
            <tr>
              <td>You need every keystroke anyway</td>
              <td>controlled state is fine</td>
            </tr>
          </tbody>
        </table>
      </Section>
    </ConceptPage>
  );
}

/** A small uncontrolled form, for contrast. */
function UncontrolledForm() {
  const [result, setResult] = useState('(nothing submitted yet)');
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div>
      <form
        className="row"
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          setResult(`name=${String(data.get('name'))}, topic=${String(data.get('topic'))}`);
          event.currentTarget.reset();
          inputRef.current?.focus();
        }}
      >
        <input ref={inputRef} name="name" type="text" placeholder="name" style={{ maxWidth: 160 }} />
        <select name="topic" defaultValue="react" style={{ maxWidth: 160 }}>
          <option value="react">React</option>
          <option value="hooks">Hooks</option>
          <option value="routing">Routing</option>
        </select>
        <button className="primary" type="submit">
          Submit
        </button>
      </form>
      <p className="mono" style={{ marginTop: '.5rem' }}>
        {result}
      </p>
    </div>
  );
}
