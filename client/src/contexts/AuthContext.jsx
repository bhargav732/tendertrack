import PropTypes from 'prop-types';
import { createContext, useCallback, useEffect, useMemo, useState } from 'react';

import api from 'api/client';

export const AuthContext = createContext(null);

// ==============================|| AUTH CONTEXT ||============================== //

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true);

  // On first load, ask the server who is logged in (the JWT lives in an httpOnly cookie)
  useEffect(() => {
    api
      .get('/auth/me')
      .then((res) => setUser(res.data.user))
      .catch(() => setUser(null))
      .finally(() => setInitializing(false));
  }, []);

  // If any request comes back 401 (session expired), log out locally
  useEffect(() => {
    const id = api.interceptors.response.use(
      (res) => res,
      (err) => {
        if (err.response?.status === 401 && !err.config.url.startsWith('/auth/')) setUser(null);
        return Promise.reject(err);
      }
    );
    return () => api.interceptors.response.eject(id);
  }, []);

  const login = useCallback(async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    setUser(res.data.user);
    return res.data.user;
  }, []);

  const register = useCallback(async (values) => {
    const res = await api.post('/auth/register', values);
    setUser(res.data.user);
    return res.data.user;
  }, []);

  const logout = useCallback(async () => {
    await api.post('/auth/logout').catch(() => {});
    // Full reload to the login page: guarantees no cached data from this user survives into the next login
    const base = (import.meta.env.VITE_APP_BASE_NAME || '/').replace(/\/?$/, '/');
    window.location.replace(`${base}login`);
  }, []);

  const value = useMemo(
    () => ({ user, setUser, isAdmin: user?.role === 'admin', initializing, login, register, logout }),
    [user, initializing, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

AuthProvider.propTypes = { children: PropTypes.node };
