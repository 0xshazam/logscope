import { loginUser } from "@/services/AuthService";
import { createContext, useContext, useEffect, useState } from "react";

//shape of user matches our JWT claims
interface User {
  id: number;
  email: string;
  username: string;
  roles: string[];
}

//defining what AuthContext will expose
interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean; // Add loading state
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  setAuthUser: (token: string) => void;
}

//creating the context empty at the start
const AuthContext = createContext<AuthContextType | undefined>(undefined);

//AuthProvider the manager
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(
    localStorage.getItem("token") //initializing the token from the local storage
  );
  const [isLoading, setIsLoading] = useState<boolean>(true); //loading state

  //decode JWT payload
  const decodeToken = (token: string): User => {
    const payload = JSON.parse(atob(token.split(".")[1]));
    const roles = payload.roles.map((r: string) =>
      r.startsWith("ROLE_") ? r.replace("ROLE_", "") : r
    );
    return {
      id: payload.userId,
      email: payload.sub,
      username: payload.username,
      roles,
    };
  };

  //when component mounts or token changes, update user
  useEffect(() => {
    const initAuth = async () => {
      if (token) {
        try {
          const u = decodeToken(token);
          setUser(u);
        } catch (e) {
          console.error("Invalid token", e);
          // Clear invalid token from localStorage
          localStorage.removeItem("token");
          setToken(null);
          setUser(null);
        }
      } else {
        setUser(null);
      }
      setIsLoading(false); //authentication check complete
    };

    initAuth();
  }, [token]);

  //login function: call backend, save token
  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const { data } = await loginUser({ email, password });
      localStorage.setItem("token", data.token);
      setToken(data.token); //triggers useEffect, decodes user
    } catch (error) {
      setIsLoading(false);
      throw error;
    }
    //isLoading will be set to false in useEffect
  };

  //logout function: clear everything
  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
    setIsLoading(false);
  };

  const setAuthUser = (token: string) => {
    localStorage.setItem("token", token);
    setToken(token); //triggers useEffect and decodes new claims
  };

  return (
    <AuthContext.Provider
      value={{ user, token, isLoading, login, logout, setAuthUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// Hook to use context easily
// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
