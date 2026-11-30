import { Suspense } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { CONCEPTS } from './concepts';

/**
 * The application shell: sidebar navigation plus the routed page.
 *
 * Two React ideas worth spotting here:
 *
 *  - `<Outlet />` is where the matched child route renders. This component is
 *    the "layout route" that every page shares.
 *  - `<Suspense>` wraps the outlet, so a lazily-loaded page can show a fallback
 *    while its JavaScript is still downloading.
 */
export default function RootLayout() {
  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand__mark">R</div>
          <div>
            <span className="brand__text">React Concepts</span>
            <span className="brand__sub">Playground &middot; React 19</span>
          </div>
        </div>

        <nav className="nav">
          {CONCEPTS.map((concept, index) => (
            <NavLink
              key={concept.path}
              to={concept.path}
              // `end` stops the "/" link from looking active on every page.
              end={concept.path === '/'}
            >
              <span className="nav__num">{index + 1}</span>
              {concept.title}
            </NavLink>
          ))}

          <div className="nav__divider">Also</div>
          <NavLink to="/interview">
            <span className="nav__num">Q</span>
            Interview prep
          </NavLink>
          <NavLink to="/admin">
            <span className="nav__num">*</span>
            Admin (protected)
          </NavLink>
        </nav>
      </aside>

      <main className="content">
        <Suspense fallback={<div className="fallback">Loading the page&hellip;</div>}>
          <Outlet />
        </Suspense>

        <p className="muted center" style={{ marginTop: '2rem', fontSize: '.8rem' }}>
          ReactConceptsPlayground &middot; every page is a lazy-loaded route &middot; open the
          Network tab and watch.
        </p>
      </main>
    </div>
  );
}
