import { lazy } from 'react';

// project imports
import Loadable from 'components/Loadable';
import { GuestOnly } from './guards';

// jwt auth
const LoginPage = Loadable(lazy(() => import('pages/auth/Login')));
const RegisterPage = Loadable(lazy(() => import('pages/auth/Register')));

// ==============================|| AUTH ROUTING ||============================== //

const LoginRoutes = {
  path: '/',
  element: <GuestOnly />,
  children: [
    { path: 'login', element: <LoginPage /> },
    { path: 'register', element: <RegisterPage /> }
  ]
};

export default LoginRoutes;
