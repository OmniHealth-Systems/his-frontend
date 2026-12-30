import React, { createContext, useContext, useMemo, useState } from 'react';

const HARNESS_ROLES = {
  superadmin: {
    sub: 'harness|superadmin',
    name: 'Dra. Demo Superadmin',
    email: 'superadmin.demo@his.local',
    'https://omnihis.clinic/roles': ['superadmin'],
  },
  admin: {
    sub: 'harness|admin',
    name: 'Admin Sede Demo',
    email: 'admin.demo@his.local',
    'https://omnihis.clinic/roles': ['admin'],
  },
  medico: {
    sub: 'harness|medico',
    name: 'Dr. Demo Médico',
    email: 'medico.demo@his.local',
    'https://omnihis.clinic/roles': ['medico'],
  },
};

const Auth0MockContext = createContext(null);

function resolveInitialRole() {
  try {
    const key = window.localStorage.getItem('his_harness_role');
    if (key && HARNESS_ROLES[key]) return key;
  } catch {
    // ignore storage errors in restricted contexts
  }
  return 'superadmin';
}

/**
 * Harness aislado exclusivamente para pruebas visuales locales (M25-A05).
 * Nunca se importa ni se empaqueta en vite.config.js de producción.
 */
export function Auth0Provider({ children }) {
  const [role, setRole] = useState(resolveInitialRole);
  const [isAuthenticated, setIsAuthenticated] = useState(true);

  const value = useMemo(
    () => ({
      isAuthenticated,
      isLoading: false,
      user: isAuthenticated ? HARNESS_ROLES[role] : undefined,
      error: undefined,
      loginWithRedirect: async () => {
        setIsAuthenticated(true);
      },
      logout: async () => {
        setIsAuthenticated(false);
      },
      getAccessTokenSilently: async () => `harness-synthetic-token-${role}`,
      __setHarnessRole: (nextRole) => {
        if (!HARNESS_ROLES[nextRole]) return;
        try {
          window.localStorage.setItem('his_harness_role', nextRole);
        } catch {
          // ignore
        }
        setRole(nextRole);
      },
    }),
    [isAuthenticated, role],
  );

  return (
    <Auth0MockContext.Provider value={value}>
      {children}
    </Auth0MockContext.Provider>
  );
}

export function useAuth0() {
  const ctx = useContext(Auth0MockContext);
  if (!ctx) {
    throw new Error('auth0Mock: useAuth0 usado fuera de Auth0Provider');
  }
  return ctx;
}
