import { lazy } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import RootLayout from './RootLayout';
import { ProtectedRoute } from '../components/ProtectedRoute';

/**
 * The route table.
 *
 * Every page is loaded with React.lazy, which means each one becomes its own
 * JavaScript chunk. The browser only downloads a page when the user visits it,
 * and <Suspense> in RootLayout shows a fallback while that happens.
 *
 *     const ComponentsDemo = lazy(() => import('../concepts/02-components/ComponentsDemo'));
 *
 * is all there is to it - as long as the module has a default export.
 */

const WhatIsReact = lazy(() => import('../concepts/01-what-is-react/WhatIsReact'));
const ComponentsDemo = lazy(() => import('../concepts/02-components/ComponentsDemo'));
const JsxDemo = lazy(() => import('../concepts/03-jsx/JsxDemo'));
const PropsDemo = lazy(() => import('../concepts/04-props/PropsDemo'));
const StateDemo = lazy(() => import('../concepts/05-state/StateDemo'));
const DataBindingDemo = lazy(() => import('../concepts/06-data-binding/DataBindingDemo'));
const ConditionalRenderingDemo = lazy(
  () => import('../concepts/07-conditional-rendering/ConditionalRenderingDemo'),
);
const ListsKeysDemo = lazy(() => import('../concepts/08-lists-and-keys/ListsKeysDemo'));
const EventsDemo = lazy(() => import('../concepts/09-events/EventsDemo'));
const HooksDemo = lazy(() => import('../concepts/10-hooks/HooksDemo'));
const LifecycleDemo = lazy(() => import('../concepts/11-lifecycle/LifecycleDemo'));
const ContextDemo = lazy(() => import('../concepts/12-context/ContextDemo'));
const RoutingDemo = lazy(() => import('../concepts/13-routing/RoutingDemo'));
const RouteOverview = lazy(() => import('../concepts/13-routing/RouteOverview'));
const RouteDetail = lazy(() => import('../concepts/13-routing/RouteDetail'));
const ProtectedRoutesDemo = lazy(
  () => import('../concepts/14-protected-routes/ProtectedRoutesDemo'),
);
const AdminPage = lazy(() => import('../concepts/14-protected-routes/AdminPage'));
const LazyLoadingDemo = lazy(() => import('../concepts/15-lazy-loading/LazyLoadingDemo'));
const ApiCallsDemo = lazy(() => import('../concepts/16-api-calls/ApiCallsDemo'));
const FormsDemo = lazy(() => import('../concepts/17-forms/FormsDemo'));
const CustomHooksDemo = lazy(() => import('../concepts/18-custom-hooks/CustomHooksDemo'));
const RxjsDemo = lazy(() => import('../concepts/19-rxjs/RxjsDemo'));
const ReactDomDemo = lazy(() => import('../concepts/20-react-dom/ReactDomDemo'));
const InterviewPrep = lazy(() => import('../concepts/interview/InterviewPrep'));
const NotFound = lazy(() => import('../concepts/not-found/NotFound'));

export const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    children: [
      { index: true, element: <WhatIsReact /> },

      { path: 'components', element: <ComponentsDemo /> },
      { path: 'jsx', element: <JsxDemo /> },
      { path: 'props', element: <PropsDemo /> },
      { path: 'state', element: <StateDemo /> },
      { path: 'data-binding', element: <DataBindingDemo /> },
      { path: 'conditional-rendering', element: <ConditionalRenderingDemo /> },
      { path: 'lists-and-keys', element: <ListsKeysDemo /> },
      { path: 'events', element: <EventsDemo /> },
      { path: 'hooks', element: <HooksDemo /> },
      { path: 'lifecycle', element: <LifecycleDemo /> },
      { path: 'context', element: <ContextDemo /> },

      // A parent route with child routes - see the Routing page.
      {
        path: 'routing',
        element: <RoutingDemo />,
        children: [
          { index: true, element: <RouteOverview /> },
          { path: 'detail/:id', element: <RouteDetail /> },
        ],
      },

      { path: 'protected-routes', element: <ProtectedRoutesDemo /> },

      // Everything inside this group requires authentication.
      {
        element: <ProtectedRoute />,
        children: [{ path: 'admin', element: <AdminPage /> }],
      },

      { path: 'lazy-loading', element: <LazyLoadingDemo /> },
      { path: 'api-calls', element: <ApiCallsDemo /> },
      { path: 'forms', element: <FormsDemo /> },
      { path: 'custom-hooks', element: <CustomHooksDemo /> },
      { path: 'rxjs', element: <RxjsDemo /> },
      { path: 'react-dom', element: <ReactDomDemo /> },

      { path: 'interview', element: <InterviewPrep /> },

      // The wildcard catches anything that fell through.
      { path: '*', element: <NotFound /> },
    ],
  },
]);
