import { createContext, useContext, useState } from 'react';

// Demo-only credentials (client side). Replace with real API auth for production.
const USER = 'rinku';
const PASS = 'Rinku@7744';

const AuthCtx = createContext(null);
export const useAuth = () => useContext(AuthCtx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => localStorage.getItem('sm_user'));
  const login = (id, pw) => {
    if (id.trim() === USER && pw === PASS) {
      localStorage.setItem('sm_user', USER);
      setUser(USER);
      return true;
    }
    return false;
  };
  const logout = () => { localStorage.removeItem('sm_user'); setUser(null); };
  return <AuthCtx.Provider value={{ user, login, logout }}>{children}</AuthCtx.Provider>;
}
