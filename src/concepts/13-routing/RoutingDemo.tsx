import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { ConceptPage, CodeBlock, Note, QAList, Section } from '../../components/ConceptPage';

/**
 * CONCEPT 13 - ROUTING (the layout).
 *
 * React has no router built in - routing is a library you add. This app uses
 * React Router. The router watches the URL and renders the matching route, so
 * the page changes without a full reload.
 *
 * This component is the parent route for /routing. It renders its own
 * <Outlet />, which is where the child route appears.
 */
export default function RoutingDemo() {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <ConceptPage
      number={13}
      title="Routing"
      lead="Navigate between views with React Router. The URL becomes the source of truth, so every screen is linkable, bookmarkable and reachable with the back button."
      whyItMatters={
        <>
          <p>
            A single-page app swaps components instead of loading pages, which is fast - but it also
            means the browser has no idea what "page" you are on. Without a router you lose the URL, the
            back button, refresh, deep links and shareable links. Every one of those is something users
            expect.
          </p>
          <p>
            A router gives the URL back its meaning: it maps a path to a component tree, keeps history in
            sync, and gives you the pieces you need to read parameters out of the URL.
          </p>
        </>
      }
      interview={
        <QAList
          items={[
            'React Router is a third-party library, not part of React. The modern API is createBrowserRouter + <RouterProvider />, with the routes defined as objects.',
            'Nested routes mirror the UI: a parent route renders the shared layout and an <Outlet />, and child routes fill it. The parent stays mounted while children swap.',
            'useParams reads route parameters (/detail/:id). useSearchParams reads the query string (?from=list). useNavigate navigates in code; <Link> renders an anchor.',
            'Use <Link> / <NavLink> rather than <a href>. A plain anchor does a full page reload and throws the whole app away.',
            'A layout route keeps state across child navigations, which is exactly why nested routing exists - the sidebar does not remount when you change page.',
            'The catch-all route path="*" renders a 404 instead of a blank screen.',
          ]}
        />
      }
    >
      <Section title="Current location">
        <dl className="kv">
          <dt>pathname</dt>
          <dd className="mono">{location.pathname}</dd>
          <dt>search</dt>
          <dd className="mono">{location.search || '(none)'}</dd>
          <dt>key</dt>
          <dd className="mono">{location.key}</dd>
        </dl>
      </Section>

      <Section title="Child routes inside a layout">
        <p className="muted">
          These links swap only the panel below - this page, and the sidebar, stay mounted. Watch the URL.
        </p>

        <div className="row" style={{ marginBottom: '.8rem' }}>
          <NavLink to="/routing" end className={({ isActive }) => `pill pill--button${isActive ? ' active' : ''}`}>
            Overview
          </NavLink>
          <NavLink
            to="/routing/detail/1"
            className={({ isActive }) => `pill pill--button${isActive ? ' active' : ''}`}
          >
            Detail 1
          </NavLink>
          <NavLink
            to="/routing/detail/2?from=link"
            className={({ isActive }) => `pill pill--button${isActive ? ' active' : ''}`}
          >
            Detail 2 (?from=link)
          </NavLink>
        </div>

        <div className="row" style={{ marginBottom: '.8rem' }}>
          <button className="primary" onClick={() => void navigate('/routing/detail/3')}>
            Navigate in code
          </button>
          <button onClick={() => void navigate(-1)}>Go back</button>
        </div>

        <div className="panel panel--soft" style={{ margin: 0 }}>
          <Outlet />
        </div>
      </Section>

      <Section title="The route table">
        <CodeBlock
          code={`export const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,            // shared shell
    children: [
      { index: true, element: <Home /> },       // "/"
      { path: 'routing', element: <RoutingDemo />, children: [
          { index: true, element: <Overview /> },     // "/routing"
          { path: 'detail/:id', element: <Detail /> },// "/routing/detail/1"
      ]},
      { path: '*', element: <NotFound /> },     // anything else
    ],
  },
]);

// then, once, in main.tsx
<RouterProvider router={router} />`}
        />
      </Section>

      <Section title="Reading the URL">
        <CodeBlock
          code={`// Route parameter: /routing/detail/:id
const { id } = useParams<{ id: string }>();

// Query string: ?from=list
const [searchParams] = useSearchParams();
const from = searchParams.get('from');

// Where am I, and where am I going?
const location = useLocation();
const navigate = useNavigate();
navigate('/somewhere');
navigate(-1);                 // back
navigate('/login', { replace: true, state: { from: location.pathname } });`}
        />
        <Note>
          <strong>BrowserRouter vs HashRouter:</strong> BrowserRouter uses real paths and needs the server
          to serve index.html for every route. HashRouter puts the route after a #, which works on static
          hosting with no server config.
        </Note>
      </Section>
    </ConceptPage>
  );
}
