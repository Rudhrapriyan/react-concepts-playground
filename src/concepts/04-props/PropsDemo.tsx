import { useState } from 'react';
import { ConceptPage, CodeBlock, Note, QAList, Section } from '../../components/ConceptPage';
import { Tag, UserCard } from './UserCard';
import type { User } from './UserCard';

/**
 * CONCEPT 4 - PROPS.
 *
 * Props are how data flows DOWN the component tree: the parent passes values,
 * the child reads them. Data never flows back up through props - a child asks
 * the parent to change something by calling a function the parent passed down.
 */
export default function PropsDemo() {
  const [users, setUsers] = useState<User[]>([
    { id: 1, name: 'Vishnu', role: 'Engineer', active: true },
    { id: 2, name: 'Vinith', role: 'Designer', active: false },
    { id: 3, name: 'Rohith', role: 'Manager', active: true },
  ]);

  function toggleActive(id: number) {
    // Never mutate the object in state - build a new one.
    setUsers((current) =>
      current.map((user) => (user.id === id ? { ...user, active: !user.active } : user)),
    );
  }

  return (
    <ConceptPage
      number={4}
      title="Props"
      lead="Pass data from a parent component down to a child. Props are read-only inputs - the child uses them, but never changes them."
      whyItMatters={
        <>
          <p>
            Props are the contract between two components. The parent says "here is a user and here is
            what to do when it is clicked"; the child does not know or care where the user came from.
            That separation is what lets you reuse the same card in a list, in a search result, and in a
            detail panel.
          </p>
          <p>
            The read-only rule is the part that keeps apps predictable: only the component that owns a
            piece of state may change it. If a child could edit its props, two components would be
            writing to the same value and neither would be the source of truth.
          </p>
        </>
      }
      interview={
        <QAList
          items={[
            'Props are read-only. React will not stop you mutating an object prop, but doing so breaks the one-way data flow and causes bugs that are very hard to trace.',
            'Data flows down (props), events flow up (callback props). If two siblings must share data, lift that state to their closest common parent - or use Context.',
            'children is just a prop. Passing JSX as children is the mechanism behind composition and layout components.',
            'Destructure props in the parameter list for readability, and give optional props defaults as normal default parameters.',
            'In TypeScript you type props with an interface. It is compile-time only - there is no runtime check - so it documents the contract rather than enforcing it in the browser.',
            'Spreading ({...props}) is convenient for wrappers, but it forwards everything blindly, which makes the API harder to reason about.',
          ]}
        />
      }
    >
      <Section title="Parent passes, child renders">
        <p className="muted">
          The parent owns the list and the toggle logic. Each card receives a user object and a
          callback. Click a card's button - the parent updates state, and the cards re-render with new
          props.
        </p>

        <div className="cards">
          {users.map((user) => (
            <UserCard key={user.id} user={user} onToggle={toggleActive}>
              <Tag label={user.active ? 'can log in' : 'blocked'} tone={user.active ? 'ok' : 'muted'} />
            </UserCard>
          ))}
        </div>
      </Section>

      <Section title="The shapes of props">
        <CodeBlock
          label="Passing values"
          code={`<UserCard user={user} onToggle={toggleActive} />

// a string literal can use quotes
<Avatar size="large" />

// everything else needs braces
<Avatar size={64} hidden={false} tags={['a', 'b']} />`}
        />

        <CodeBlock
          label="Receiving them"
          code={`interface UserCardProps {
  user: User;                        // required
  onToggle?: (id: number) => void;   // optional
  children?: ReactNode;
}

function UserCard({ user, onToggle, children }: UserCardProps) {
  return <div>{user.name}{children}</div>;
}`}
        />

        <CodeBlock
          label="Spread - use sparingly"
          code={`// forwards every prop straight through
function FancyButton(props: ButtonProps) {
  return <button className="fancy" {...props} />;
}`}
        />
      </Section>

      <Section title="Events go up as function props">
        <p>
          There is no "child changes parent state" mechanism. The parent passes a function; the child
          calls it with the data the parent needs:
        </p>
        <CodeBlock
          code={`// Parent
<UserCard user={user} onToggle={toggleActive} />

// Child - it just calls what it was given
<button onClick={() => onToggle(user.id)}>Toggle</button>`}
        />
        <Note variant="warn">
          <strong>The classic mistake:</strong> writing{' '}
          <code className="inline">onClick={'{'}onToggle(user.id){'}'}</code> calls the function during
          render. Wrap it: <code className="inline">onClick={'{'}() =&gt; onToggle(user.id){'}'}</code>.
        </Note>
      </Section>
    </ConceptPage>
  );
}
