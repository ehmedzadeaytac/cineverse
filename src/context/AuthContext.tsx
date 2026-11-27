import { loginUser, registerUser } from "@/api/auth";
import type { User } from "@/types/user";
import * as SecureStore from "expo-secure-store";
import {
  createContext,
  PropsWithChildren,
  useContext,
  useEffect,
  useState,
} from "react";

const SESSION_KEY = "session";

type AuthContextValue = {
  user: User | null;
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<boolean>;
  signUp: (name: string, email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        const saved = await SecureStore.getItemAsync(SESSION_KEY);

        if (mounted && saved) {
          setUser(JSON.parse(saved));
        }
      } catch (error) {
        console.warn("Could not restore session", error);
      } finally {
        if (mounted) setIsLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  const saveSession = async (newUser: User) => {
    await SecureStore.setItemAsync(SESSION_KEY, JSON.stringify(newUser));
    setUser(newUser);
  };

  const signIn = async (email: string, password: string) => {
    const found = await loginUser(email, password);

    if (!found) return false;

    await saveSession(found);
    return true;
  };

  const signUp = async (name: string, email: string, password: string) => {
    const created = await registerUser(name, email, password);
    await saveSession(created);
  };

  const signOut = async () => {
    await SecureStore.deleteItemAsync(SESSION_KEY);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be inside AuthProvider");
  }

  return context;
}