import { useState } from 'react';
import { ConceptPage, CodeBlock, Note, QAList, Section } from '../../components/ConceptPage';
import { Badge, Button } from './Button';

/**
 * CONCEPT 2 - COMPONENTS.
 *
 * A component is a function that returns JSX. You build a UI by nesting them,
 * and you get reuse, isolation and testability for free.
 */
export default function ComponentsDemo() {
  const [count, setCount] = useState(0);

  return (
    <ConceptPage
      number={2}
      title="Components"
      lead="Reusable UI pieces built from JSX plus JavaScript or TypeScript. This page is itself one component that renders three smaller ones."
      whyItMatters={
        <>
          <p>
            Without components you get one enormous template where every button, every card and every
            piece of logic is copy-pasted. Change the button style and you have to find all forty places.
            With components there is one <code className="inline">Button</code>, and its definition is
            the only place the look and behaviour live.
          </p>
          <p>
            Components also give you a boundary for thinking: a component's props are its public API,
            and everything inside is private. That is what lets a large UI stay understandable.
          </p>
        </>
      }
      interview={
        <QAList
          items={[
            'A component is just a function that returns JSX. The name must start with a capital letter, otherwise JSX treats it as an HTML tag.',
            'Function components are the standard. Class components still work but you should not write new ones.',
            'A component must return a single root: one element, or a Fragment (<></>) if you need several siblings.',
            'Components are pure with respect to their props: given the same props they render the same output, and they never mutate their props.',
            'Splitting into components is a design decision. Split when a piece is reused, or when a piece has its own state or its own reason to change.',
          ]}
        />
      }
    >
      <Section title="The component in use">
        <p className="muted">
          Three instances of the same <code className="inline">Button</code>, each with different props,
          plus a badge. Click them - the parent owns the counter.
        </p>

        <div className="row" style={{ marginBottom: '.8rem' }}>
          <Button variant="primary" onClick={() => setCount((c) => c + 1)}>
            Primary
          </Button>
          <Button onClick={() => setCount((c) => c + 1)}>Default</Button>
          <Button variant="danger" onClick={() => setCount((c) => c + 1)}>
            Danger
          </Button>
          <Button disabled>Disabled</Button>
        </div>

        <p>
          Clicks: <Badge tone="ok">{count}</Badge>{' '}
          <Button onClick={() => setCount(0)}>reset</Button>
        </p>
      </Section>

      <Section title="Anatomy">
        <CodeBlock
          code={`// 1. A function...
function Button({ children, variant = 'ghost' }: ButtonProps) {
  // 2. ...that returns JSX...
  return <button className={variant}>{children}</button>;
}

// 3. ...and is used like an HTML tag, with a capital letter.
<Button variant="primary">Save</Button>`}
        />

        <div className="kv" style={{ marginTop: '.8rem' }}>
          <dt>Function</dt>
          <dd>the component's logic. Runs on every render.</dd>
          <dt>Return value</dt>
          <dd>a description of the UI, not DOM nodes.</dd>
          <dt>Props</dt>
          <dd>the inputs. Read-only - never assign to them.</dd>
          <dt>Composition</dt>
          <dd>components render components. That is the whole tree.</dd>
        </div>

        <Note>
          <strong>Re-render, not re-create.</strong> When state changes, React calls your function again
          and diffs the result. It does not throw the DOM away and rebuild it, so you do not lose focus
          or scroll position.
        </Note>
      </Section>

      <Section title="One rule people forget">
        <p>
          A component must return a <strong>single root node</strong>. If you need siblings, wrap them in
          a Fragment:
        </p>
        <CodeBlock
          code={`// Error: adjacent JSX elements must be wrapped
return (
  <h1>Title</h1>
  <p>Body</p>
);

// Fine: a Fragment adds no extra element to the DOM
return (
  <>
    <h1>Title</h1>
    <p>Body</p>
  </>
);`}
        />
      </Section>
    </ConceptPage>
  );
}
