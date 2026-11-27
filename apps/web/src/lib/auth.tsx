import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";

import { api, type AuthUser, type RegisterInput } from "@/lib/api";
import { isStaff, isSuperAdmin } from "@/lib/format";

const TOKEN_KEY = "seven295.token";

type Status = "loading" | "authenticated" | "anonymous";

type AuthContextValue = {
  user: AuthUser | null;
  token: string | null;
  status: Status;
  isStaff: boolean;
  isSuperAdmin: boolean;
  login: (email: string, password: string, remember?: boolean) => Promise<AuthUser>;
  register: (input: RegisterInput) => Promise<AuthUser>;
  logout: () => void;
  refresh: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function readToken(): string | null {
  return localStorage.getItem(TOKEN_KEY) ?? sessionStorage.getItem(TOKEN_KEY);
}

function writeToken(token: string, remember: boolean): void {
  clearToken();
  if (remember) localStorage.setItem(TOKEN_KEY, token);
  else sessionStorage.setItem(TOKEN_KEY, token);
}

function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(() => readToken());
  const [status, setStatus] = useState<Status>("loading");

  const applySession = useCallback((nextToken: string | null, nextUser: AuthUser | null) => {
    setToken(nextToken);
    setUser(nextUser);
    setStatus(nextUser ? "authenticated" : "anonymous");
  }, []);

  const refresh = useCallback(async () => {
    const current = readToken();
    if (!current) {
      applySession(null, null);
      return;
    }

    try {
      const me = await api.me(current);
      applySession(current, {
        id: me.id,
        name: me.name,
        email: me.email,
        phone: me.phone,
        avatarUrl: me.avatarUrl,
        roles: me.roles.map((role) => role.key),
      });
    } catch {
      clearToken();
      applySession(null, null);
    }
  }, [applySession]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const login = useCallback(
    async (email: string, password: string, remember = true) => {
      const result = await api.login(email, password);
      writeToken(result.token, remember);
      applySession(result.token, result.user);
      return result.user;
    },
    [applySession],
  );

  const register = useCallback(
    async (input: RegisterInput) => {
      const result = await api.register(input);
      writeToken(result.token, true);
      applySession(result.token, result.user);
      return result.user;
    },
    [applySession],
  );

  const logout = useCallback(() => {
    clearToken();
    applySession(null, null);
  }, [applySession]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      status,
      isStaff: isStaff(user),
      isSuperAdmin: isSuperAdmin(user),
      login,
      register,
      logout,
      refresh,
    }),
    [user, token, status, login, register, logout, refresh],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
}
