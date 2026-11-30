import { Link } from 'react-router-dom';
import { ConceptPage, Note, QAList, Section } from '../../components/ConceptPage';
import { CONCEPTS } from '../../app/concepts';

/**
 * CONCEPT 1 - WHAT IS REACT?
 *
 * React is a JavaScript library (not a full framework) for building user
 * interfaces out of small, reusable pieces called components. This page is the
 * overview; every other page in the sidebar is a deep dive.
 */
export default function WhatIsReact() {
  return (
    <ConceptPage
      number={1}
      title="What is React?"
      lead="A JavaScript library for building interactive user interfaces and single-page applications. It was created at Meta and is now maintained by Meta plus a large open-source community."
      whyItMatters={
        <>
          <p>
            after React, keeping the DOM in sync with your data was manual work:{' '}
            <code className="inline">document.getElementById</code>, set some text, add a class, remove a
            node - and remember to undo all of it when the data changed. As an app grows, the number of
            those hand-written transitions grows faster than the app itself, and every one of them is a
            chance to leave the screen showing something that is not true.
          </p>
          <p>
            React flips that around. You describe what the UI should look like <em>for the current
            data</em>, and React works out the minimum set of DOM changes needed to get there. You stop
            writing transitions and start writing states.
          </p>
        </>
      }
      interview={
        <>
          <QAList
            items={[
              'React is a LIBRARY for the view layer, not a framework. It does not ship routing, data fetching or state management - you choose those (React Router, TanStack Query, Redux/Zustand).',
              'The core idea is declarative rendering: UI = f(state). You never mutate the DOM directly.',
              'It is component-based: a tree of components, each with its own inputs (props) and its own memory (state).',
              'React is not the DOM. react-dom is the renderer that knows how to talk to a browser; react-native is a different renderer for native apps. That split is why "learn once, write anywhere" works.',
              'It is not the same as the "virtual DOM" - the virtual DOM is just an implementation detail React uses to compute minimal updates.',
            ]}
          />
        </>
      }
    >
      <Section title="The mental model">
        <div className="kv" style={{ marginBottom: '.8rem' }}>
          <dt>UI</dt>
          <dd>= a function of state</dd>
          <dt>Building block</dt>
          <dd>a component (a function returning JSX)</dd>
          <dt>Input</dt>
          <dd>props (read-only, passed down)</dd>
          <dt>Memory</dt>
          <dd>state (owned by the component, changed with hooks)</dd>
          <dt>Output</dt>
          <dd>a description of the DOM, which React reconciles</dd>
        </div>

        <Note>
          <strong>Reconciliation, in one sentence:</strong> when state changes React renders a new tree
          in memory, compares it with the previous one, and applies only the differences to the real DOM.
          That is why you never need to touch the DOM yourself.
        </Note>
      </Section>

      <Section title="How to use this playground">
        <ul className="tight">
          <li>Every page in the sidebar is a concept, numbered in learning order.</li>
          <li>Each page has a live, interactive demo - then a "Why it matters" and "In an interview" section.</li>
          <li>
            Every page is a <strong>lazy-loaded route</strong>, so you can open the browser's Network tab
            and watch each page arrive as its own chunk.
          </li>
          <li>
            There is no backend. A small in-browser mock (see{' '}
            <code className="inline">src/api/mockServer.ts</code>) answers the API calls, so the data
            fetching page works offline.
          </li>
        </ul>
      </Section>

      <Section title="All 20 concepts">
        <div className="cards">
          {CONCEPTS.map((concept, index) => (
            <Link className="card" to={concept.path} key={concept.path}>
              <span className="badge badge--react">{index + 1}</span>
              <h3>{concept.title}</h3>
              <p>{concept.blurb}</p>
            </Link>
          ))}
          <Link className="card" to="/interview">
            <span className="badge badge--warn">Q&amp;A</span>
            <h3>Interview prep</h3>
            <p>Thirty questions with the answers you would actually give.</p>
          </Link>
        </div>
      </Section>
    </ConceptPage>
  );
}
