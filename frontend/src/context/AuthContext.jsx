import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { login as apiLogin, register as apiRegister, setUnauthorizedHandler } from "../api.js";

const AuthContext = createContext(null);

function savedUser() {
  try {
    return localStorage.getItem("token") ? JSON.parse(localStorage.getItem("user")) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(savedUser);

  const store = (u) => {
    localStorage.setItem("user", JSON.stringify(u));
    setUser(u);
  };
  const save = ({ token, user }) => {
    localStorage.setItem("token", token);
    store(user);
  };

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  }, []);

  useEffect(() => setUnauthorizedHandler(logout), [logout]);

  const login = async (credentials) => save(await apiLogin(credentials));
  const register = async (details) => save(await apiRegister(details));

  return (
    <AuthContext.Provider value={{ user, login, register, logout, updateUser: store }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
