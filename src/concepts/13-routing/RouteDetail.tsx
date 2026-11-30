import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom';

interface DetailState {
  from?: string;
}

/** The parameterised child route: /routing/detail/:id */
export default function RouteDetail() {
  const { id } = useParams<{ id: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();

  // State passed through navigation is typed with a cast - it is not validated.
  const state = location.state as DetailState | null;

  return (
    <div>
      <h3 style={{ marginTop: 0 }}>Detail (route parameter)</h3>

      <dl className="kv">
        <dt>:id (useParams)</dt>
        <dd className="mono">{id ?? '(none)'}</dd>
        <dt>?from (useSearchParams)</dt>
        <dd className="mono">{searchParams.get('from') ?? '(none)'}</dd>
        <dt>state.from (passed on navigation)</dt>
        <dd className="mono">{state?.from ?? '(none)'}</dd>
        <dt>full path</dt>
        <dd className="mono">{location.pathname + location.search}</dd>
      </dl>

      <div className="row" style={{ marginTop: '.6rem' }}>
        <button
          onClick={() => {
            const next = new URLSearchParams(searchParams);
            next.set('from', 'button');
            setSearchParams(next); // updates the URL, which re-renders this route
          }}
        >
          Set ?from=button
        </button>
        <Link to="/routing">Back to the overview</Link>
      </div>

      <p className="muted" style={{ fontSize: '.85rem', marginTop: '.6rem' }}>
        Change the id in the URL bar and press enter - the same component re-renders with a new param.
      </p>
    </div>
  );
}
