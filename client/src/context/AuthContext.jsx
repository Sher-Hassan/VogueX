import { createContext, useContext, useEffect, useState } from 'react';
import api, { TOKEN_KEY, getToken } from '../api/axios.js';

// Keeps track of the signed-in user for the whole app.
// The JWT is saved in:
//   localStorage   when "Keep me signed in" is ticked (survives closing the browser)
//   sessionStorage otherwise (forgotten when the browser is closed)
const AuthContext = createContext(null);

const saveToken = (token, remember) => {
  localStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
  (remember ? localStorage : sessionStorage).setItem(TOKEN_KEY, token);
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // true until we know whether a saved token is still valid
  const [loading, setLoading] = useState(true);

  // On page load: if a token was saved, ask the server who it belongs to
  useEffect(() => {
    if (!getToken()) {
      setLoading(false);
      return;
    }
    api
      .get('/auth/me')
      .then((res) => setUser(res.data.user))
      .catch(() => logout()) // expired or invalid token
      .finally(() => setLoading(false));
  }, []);

  const login = async (email, password, remember = true) => {
    const res = await api.post('/auth/login', { email, password });
    saveToken(res.data.token, remember);
    setUser(res.data.user);
    return res.data.user;
  };

  const register = async (name, email, password) => {
    const res = await api.post('/auth/register', { name, email, password });
    saveToken(res.data.token, true);
    setUser(res.data.user);
    return res.data.user;
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(TOKEN_KEY);
    setUser(null);
  };

  const value = { user, loading, isAdmin: user?.role === 'admin', login, register, logout };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
