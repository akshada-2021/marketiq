
import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";

/* =========================================================
   API CONFIGURATION
========================================================= */

const API_URL = (
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000"
).replace(/\/+$/, "");

/* =========================================================
   TYPES
========================================================= */

type User = {
  id?: number;
  name: string;
  email: string;
};

type RegisterData = {
  name: string;
  email: string;
  password: string;
};

type LoginData = {
  email: string;
  password: string;
};

type AuthContextType = {
  user: User | null;
  token: string | null;
  register: (data: RegisterData) => Promise<void>;
  login: (data: LoginData) => Promise<void>;
  logout: () => void;
};

/* =========================================================
   AUTH CONTEXT
========================================================= */

export const AuthContext =
  createContext<AuthContextType | null>(null);

type AuthProviderProps = {
  children: ReactNode;
};

export function AuthProvider({
  children,
}: AuthProviderProps) {

  const [user, setUser] = useState<User | null>(() => {
    const savedUser = localStorage.getItem("user");

    return savedUser
      ? JSON.parse(savedUser)
      : null;
  });

  const [token, setToken] = useState<string | null>(() => {
    return localStorage.getItem("token");
  });

  /* =========================================================
     REGISTER
  ========================================================= */

  const register = async (
    data: RegisterData
  ): Promise<void> => {

    const response = await fetch(
      `${API_URL}/api/auth/register`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      }
    );

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(
        result.message || "Registration failed"
      );
    }

    if (result.user) {
      setUser(result.user);

      localStorage.setItem(
        "user",
        JSON.stringify(result.user)
      );
    }

    if (result.token) {
      setToken(result.token);

      localStorage.setItem(
        "token",
        result.token
      );
    }
  };

  /* =========================================================
     LOGIN
  ========================================================= */

  const login = async (
    data: LoginData
  ): Promise<void> => {

    const response = await fetch(
      `${API_URL}/api/auth/login`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      }
    );

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(
        result.message || "Login failed"
      );
    }

    if (result.user) {
      setUser(result.user);

      localStorage.setItem(
        "user",
        JSON.stringify(result.user)
      );
    }

    if (result.token) {
      setToken(result.token);

      localStorage.setItem(
        "token",
        result.token
      );
    }
  };

  /* =========================================================
     LOGOUT
  ========================================================= */

  const logout = () => {
    setUser(null);
    setToken(null);

    localStorage.removeItem("user");
    localStorage.removeItem("token");
  };

  /* =========================================================
     PROVIDER
  ========================================================= */

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        register,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

/* =========================================================
   USE AUTH
========================================================= */

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
}
