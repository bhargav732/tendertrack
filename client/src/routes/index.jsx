import { lazy } from 'react';
import { createBrowserRouter } from 'react-router-dom';

// project imports
import Loadable from 'components/Loadable';
import MainRoutes from './MainRoutes';
import LoginRoutes from './LoginRoutes';

const NotFound = Loadable(lazy(() => import('pages/NotFound')));

// ==============================|| ROUTING RENDER ||============================== //

const router = createBrowserRouter([MainRoutes, LoginRoutes, { path: '*', element: <NotFound /> }], {
  basename: import.meta.env.VITE_APP_BASE_NAME
});

export default router;
