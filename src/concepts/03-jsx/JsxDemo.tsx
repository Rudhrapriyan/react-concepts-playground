import { useState } from 'react';
import { ConceptPage, CodeBlock, Note, QAList, Section } from '../../components/ConceptPage';

const user = { name: 'Vishnu', role: 'Engineer' };

/**
 * CONCEPT 3 - JSX.
 *
 * JSX is not HTML and it is not a string. It is syntax that the compiler turns
 * into function calls, which is why you can put JavaScript expressions inside
 * curly braces.
 */
export default function JsxDemo() {
  const [todos, setTodos] = useState(['Learn JSX', 'Learn hooks']);
  const [name, setName] = useState('Vishnu');

  return (
    <ConceptPage
      number={3}
      title="JSX"
      lead="Write HTML-like syntax inside JavaScript to describe the UI. The compiler turns each element into a function call, so expressions, variables and functions all work inside it."
      whyItMatters={
        <>
          <p>
            The alternative is building the UI with imperative calls -{' '}
            <code className="inline">createElement('div', ...)</code> everywhere, or string
            concatenation. Both separate the structure of the UI from the logic that feeds it, and both
            get unreadable fast.
          </p>
          <p>
            JSX keeps them together: the markup and the data that fills it sit on the same lines, so a
            component reads top to bottom like the thing it renders.
          </p>
        </>
      }
      interview={
        <QAList
          items={[
            'JSX is syntactic sugar. <h1>Hi</h1> compiles to jsx("h1", { children: "Hi" }) - a function call, not a string, not HTML.',
            'It is therefore NOT parsed by the browser. It must be compiled first (Babel, or the JSX transform built into TypeScript / Vite).',
            'Braces {} switch from markup to JavaScript. Only expressions go inside - not statements like if or for.',
            'Differences from HTML: className instead of class, htmlFor instead of for, camelCase events (onClick), and inline styles take an object, not a string.',
            'A component name must be capitalised so JSX knows it is a component and not a DOM tag.',
            'JSX prevents injection by default: values are escaped, so you cannot accidentally render raw HTML unless you opt in with dangerouslySetInnerHTML.',
          ]}
        />
      }
    >
      <Section title="Expressions inside braces">
        <div className="row" style={{ marginBottom: '.6rem' }}>
          <input
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            style={{ maxWidth: 220 }}
          />
        </div>

        <table className="grid">
          <thead>
            <tr>
              <th>You write</th>
              <th>You get</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="mono">{'{"name"}'}</td>
              <td>{name}</td>
            </tr>
            <tr>
              <td className="mono">{'{name.toUpperCase()}'}</td>
              <td>{name.toUpperCase()}</td>
            </tr>
            <tr>
              <td className="mono">{'{2 + 3}'}</td>
              <td>{2 + 3}</td>
            </tr>
            <tr>
              <td className="mono">{'{user.role}'}</td>
              <td>{user.role}</td>
            </tr>
            <tr>
              <td className="mono">{'{todos.length} todos'}</td>
              <td>{todos.length} todos</td>
            </tr>
            <tr>
              <td className="mono">{'{todos.length > 1 ? "many" : "few"}'}</td>
              <td>{todos.length > 1 ? 'many' : 'few'}</td>
            </tr>
          </tbody>
        </table>

        <p className="muted" style={{ marginTop: '.6rem' }}>
          Note that only <em>expressions</em> work. <code className="inline">{'{% if (x) { } %}'}</code> is
          not valid - use a ternary or move the branch above the return.
        </p>
      </Section>

      <Section title="Attributes, styles and lists">
        <p>
          Attributes look like HTML but are JavaScript. Inline styles are objects, and lists come from
          <code className="inline"> .map()</code>:
        </p>
        <CodeBlock
          code={`// className, not class. htmlFor, not for.
<div className="card" htmlFor="email" />

// inline style is an object with camelCase keys
<div style={{ marginTop: 8, color: 'red' }} />

// a list: map returns an array of elements, each with a key
<ul>
  {todos.map((todo) => (
    <li key={todo}>{todo}</li>
  ))}
</ul>

// comments need braces
{/* this is a comment inside JSX */}`}
        />

        <ul className="tight" style={{ marginTop: '.6rem' }}>
          {todos.map((todo, index) => (
            <li key={todo}>
              {index + 1}. {todo}{' '}
              <button
                className="ghost"
                onClick={() => setTodos((current) => current.filter((t) => t !== todo))}
              >
                remove
              </button>
            </li>
          ))}
        </ul>
        <button onClick={() => setTodos((current) => [...current, `New task ${current.length + 1}`])}>
          Add a task
        </button>
      </Section>

      <Section title="What JSX compiles to">
        <p className="muted">
          This is the part interviewers like. JSX is transformed into function calls before the browser
          ever sees it:
        </p>
        <CodeBlock
          label="You write"
          code={`const element = <h1 className="title">Hello, {name}!</h1>;`}
        />
        <CodeBlock
          label="The compiler emits (automatic runtime)"
          code={`import { jsx as _jsx } from 'react/jsx-runtime';

const element = _jsx('h1', {
  className: 'title',
  children: ['Hello, ', name, '!'],
});`}
        />
        <Note>
          Because it is a function call, an element is just a plain object - a description. That is why
          you can store it in a variable, return it from a function, or put it in an array. React only
          turns it into DOM when it renders.
        </Note>
      </Section>

      <Section title="The gotchas">
        <table className="grid">
          <thead>
            <tr>
              <th>HTML</th>
              <th>JSX</th>
              <th>Why</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="mono">class</td>
              <td className="mono">className</td>
              <td>class is a reserved word in JavaScript</td>
            </tr>
            <tr>
              <td className="mono">for</td>
              <td className="mono">htmlFor</td>
              <td>for is also reserved</td>
            </tr>
            <tr>
              <td className="mono">onclick</td>
              <td className="mono">onClick</td>
              <td>JSX props are camelCase</td>
            </tr>
            <tr>
              <td className="mono">style="color:red"</td>
              <td className="mono">{'style={{ color: "red" }}'}</td>
              <td>style takes an object, not a string</td>
            </tr>
            <tr>
              <td className="mono">&lt;br&gt;</td>
              <td className="mono">&lt;br /&gt;</td>
              <td>every tag must be closed</td>
            </tr>
          </tbody>
        </table>
      </Section>
    </ConceptPage>
  );
}
