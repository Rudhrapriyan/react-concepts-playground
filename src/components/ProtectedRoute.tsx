import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * CONCEPT 14b - a protected route.
 *
 * This is not a special React Router feature. It is an ordinary route element
 * that decides whether to render its children or send the user somewhere else.
 *
 * Used as a LAYOUT route (it renders <Outlet />), so you can wrap as many
 * child routes as you like in one guard:
 *
 *   {
 *     element: <ProtectedRoute />,
 *     children: [{ path: 'admin', element: <AdminPage /> }],
 *   }
 *
 * `replace` stops the blocked URL from filling up the browser history, and
 * `state.from` remembers where the user was going so you can send them back
 * after they log in.
 */
export function ProtectedRoute() {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/protected-routes" replace state={{ from: location.pathname }} />;
  }

  return <Outlet />;
}
