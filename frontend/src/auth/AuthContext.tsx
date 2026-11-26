import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { api, getToken, setToken } from "../api/client";
import type { Cart, User } from "../api/types";

interface SessionState {
  user: User | null;
  loading: boolean;
  cart: Cart | null;
  signIn: (email: string, password: string) => Promise<User>;
  signOut: () => void;
  refreshCart: () => Promise<void>;
}

const SessionContext = createContext<SessionState | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshCart = useCallback(async () => {
    if (!getToken()) {
      setCart(null);
      return;
    }
    try {
      setCart(await api.getCart());
    } catch {
      setCart(null);
    }
  }, []);

  useEffect(() => {
    if (!getToken()) {
      setLoading(false);
      return;
    }
    api
      .me()
      .then(async (me) => {
        setUser(me);
        await refreshCart();
      })
      .catch(() => setToken(null))
      .finally(() => setLoading(false));
  }, [refreshCart]);

  const signIn = useCallback(
    async (email: string, password: string) => {
      const result = await api.login(email, password);
      setToken(result.access_token);
      setUser(result.user);
      await refreshCart();
      return result.user;
    },
    [refreshCart],
  );

  const signOut = useCallback(() => {
    setToken(null);
    setUser(null);
    setCart(null);
  }, []);

  const value = useMemo(
    () => ({ user, loading, cart, signIn, signOut, refreshCart }),
    [user, loading, cart, signIn, signOut, refreshCart],
  );
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionState {
  const value = useContext(SessionContext);
  if (!value) throw new Error("useSession must be used inside <SessionProvider>");
  return value;
}
