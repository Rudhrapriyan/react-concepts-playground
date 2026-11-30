import { useState } from 'react';
import { ConceptPage, CodeBlock, Note, QAList, Section } from '../../components/ConceptPage';

interface Row {
  id: number;
  label: string;
}

const INITIAL_ROWS: Row[] = [
  { id: 101, label: 'Alpha' },
  { id: 102, label: 'Bravo' },
  { id: 103, label: 'Charlie' },
  { id: 104, label: 'Delta' },
];

/**
 * CONCEPT 8 - LISTS & KEYS.
 *
 * You render a list by mapping an array to an array of elements. The `key` prop
 * tells React which element is which, so it can move DOM nodes instead of
 * rebuilding them - and so component state stays attached to the right row.
 */
export default function ListsKeysDemo() {
  const [rows, setRows] = useState<Row[]>(INITIAL_ROWS);
  const [sortAsc, setSortAsc] = useState(true);
  const [filter, setFilter] = useState('');

  const visible = rows
    .filter((row) => row.label.toLowerCase().includes(filter.toLowerCase()))
    .sort((a, b) => (sortAsc ? a.label.localeCompare(b.label) : b.label.localeCompare(a.label)));

  function remove(id: number) {
    setRows((current) => current.filter((row) => row.id !== id));
  }

  return (
    <ConceptPage
      number={8}
      title="Lists & Keys"
      lead="Render arrays with .map() and give every item a stable, unique key. The key is how React knows which row is which between renders."
      whyItMatters={
        <>
          <p>
            When a list changes - an item is added, removed or reordered - React has to work out what
            actually moved. With a good key it moves the existing DOM nodes and keeps their state. With a
            bad key it reuses the wrong nodes, and you get a bug that looks like data corruption: a
            checkbox that stays ticked on the wrong row, an input showing another row's text.
          </p>
          <p>
            Keys are also a performance feature. Reusing a node is far cheaper than destroying and
            recreating it, and it is what stops inputs from losing focus while you type.
          </p>
        </>
      }
      interview={
        <QAList
          items={[
            'A key must be unique among siblings and stable across renders. A database id is ideal. Array index is a last resort.',
            'React uses keys to match up the previous and next lists. Without them React falls back to position, which is why missing keys warn in the console.',
            'The index-as-key bug appears when the list is reordered, filtered or has items removed: state and DOM get attached to the wrong item.',
            'Keys do not need to be globally unique - only unique among their siblings. Two separate lists can both use key={1}.',
            'Keys must be on the element returned by map, not on the component inside it. The key is read by React, not passed as a prop.',
            'To read the value inside the mapped component, pass it explicitly as a prop - React strips key out.',
            'Keys are not just for lists. Adding a key to any element forces React to treat it as a new element and remount it - a legitimate way to reset a component.',
          ]}
        />
      }
    >
      <Section title="A live list">
        <div className="row" style={{ marginBottom: '.6rem' }}>
          <input
            type="search"
            placeholder="filter..."
            style={{ maxWidth: 220 }}
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
          />
          <button onClick={() => setSortAsc((value) => !value)}>
            Sort {sortAsc ? 'Z-A' : 'A-Z'}
          </button>
          <button
            onClick={() => setRows((current) => [...current, { id: Date.now(), label: 'New row' }])}
          >
            Add a row
          </button>
          <button onClick={() => setRows(INITIAL_ROWS)}>Reset</button>
        </div>

        {visible.length === 0 ? (
          <p className="muted">No rows match that filter.</p>
        ) : (
          <ul className="tight">
            {visible.map((row) => (
              <li key={row.id}>
                <span className="mono">{row.id}</span> - {row.label}{' '}
                <button className="ghost" onClick={() => remove(row.id)}>
                  remove
                </button>
              </li>
            ))}
          </ul>
        )}

        <CodeBlock
          code={`{rows.map((row) => (
  <li key={row.id}>      {/* stable, unique, from the data */}
    {row.label}
  </li>
))}`}
        />
      </Section>

      <Section title="Why the key matters - try this">
        <p className="muted">
          Below are two identical lists. Each row has an <strong>uncontrolled</strong> text input, so the
          typed value lives in the DOM node. Type something different into a few rows, then remove the
          first row from each list and watch what happens.
        </p>

        <div className="cards">
          <div className="panel panel--soft">
            <h3>
              key={'{'}row.id{'}'} <span className="badge badge--ok">correct</span>
            </h3>
            <p className="muted" style={{ fontSize: '.82rem' }}>
              React tracks each row by identity, so removing row 101 leaves the others untouched.
            </p>
            <ul className="tight">
              {rows.map((row) => (
                <li key={row.id}>
                  <span className="mono">{row.label}</span>{' '}
                  <input type="text" defaultValue="" placeholder="type here" style={{ maxWidth: 130 }} />
                </li>
              ))}
            </ul>
          </div>

          <div className="panel panel--soft">
            <h3>
              key={'{'}index{'}'} <span className="badge badge--warn">buggy</span>
            </h3>
            <p className="muted" style={{ fontSize: '.82rem' }}>
              React tracks position. Remove the first row and every input keeps the text that belonged
              to the row above it.
            </p>
            <ul className="tight">
              {rows.map((row, index) => (
                // eslint-disable-next-line react/no-array-index-key
                <li key={index}>
                  <span className="mono">{row.label}</span>{' '}
                  <input type="text" defaultValue="" placeholder="type here" style={{ maxWidth: 130 }} />
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="row" style={{ marginTop: '.6rem' }}>
          <button onClick={() => remove(rows[0]?.id ?? 0)} disabled={rows.length === 0}>
            Remove the first row from both
          </button>
          <button onClick={() => setRows(INITIAL_ROWS)}>Reset both</button>
        </div>

        <Note variant="warn">
          The right-hand list is not broken by accident - it is doing exactly what "key = position" means.
          React reuses node 0 for whatever is now first, and the DOM input keeps its value. This is the
          classic index-key bug.
        </Note>
      </Section>

      <Section title="When an index key is acceptable">
        <ul className="tight">
          <li>The list never reorders, never filters, and items are only ever appended.</li>
          <li>The rows are purely presentational - no inputs, no local state, no animation.</li>
          <li>You genuinely have no unique value and the list is static.</li>
        </ul>
        <p className="muted">
          Even then, a stable id costs nothing and removes a whole category of future bugs.
        </p>
      </Section>
    </ConceptPage>
  );
}
