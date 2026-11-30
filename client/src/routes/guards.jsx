import PropTypes from 'prop-types';
import { Navigate, Outlet, useLocation } from 'react-router-dom';

// project imports
import Loader from 'components/Loader';
import useAuth from 'hooks/useAuth';
import { APP_DEFAULT_PATH } from 'config';

// ==============================|| ROUTE GUARDS ||============================== //

// Logged-in users only; remembers where they were going
export function RequireAuth({ children }) {
  const { user, initializing } = useAuth();
  const location = useLocation();

  if (initializing) return <Loader />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  return children;
}

// Login / register pages: skip them if already logged in
export function GuestOnly() {
  const { user, initializing } = useAuth();
  if (initializing) return <Loader />;
  if (user) return <Navigate to={APP_DEFAULT_PATH} replace />;
  return <Outlet />;
}

// Admin-only pages
export function AdminOnly({ children }) {
  const { isAdmin } = useAuth();
  if (!isAdmin) return <Navigate to={APP_DEFAULT_PATH} replace />;
  return children;
}

RequireAuth.propTypes = { children: PropTypes.node };
AdminOnly.propTypes = { children: PropTypes.node };
