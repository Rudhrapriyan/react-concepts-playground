import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <article>
      <h1>404 - no such page</h1>
      <p className="lead">
        That URL did not match any route in <code className="inline">src/app/routes.tsx</code>.
      </p>

      <div className="panel">
        <p>
          The wildcard route <code className="inline">{'{ path: "*", element: <NotFound /> }'}</code>{' '}
          catches everything that falls through, which is how you show a friendly page instead of a blank
          screen. Put it last in the children array - routes are matched in order.
        </p>
        <Link to="/">&larr; Back to the overview</Link>
      </div>
    </article>
  );
}
