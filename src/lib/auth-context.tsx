import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { userStore, User } from "./store";

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => User | null;
  logout: () => void;
  register: (username: string, email: string, password: string) => User | null;
  refresh: () => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  login: () => null,
  logout: () => {},
  register: () => null,
  refresh: () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    setUser(userStore.getCurrent());
  }, []);

  function login(email: string, password: string): User | null {
    const u = userStore.login(email, password);
    setUser(u);
    return u;
  }

  function logout() {
    userStore.logout();
    setUser(null);
  }

  function register(username: string, email: string, password: string): User | null {
    const u = userStore.register(username, email, password);
    setUser(u);
    return u;
  }

  function refresh() {
    if (user) {
      const updated = userStore.getById(user.id) || null;
      setUser(updated);
    }
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, register, refresh }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
