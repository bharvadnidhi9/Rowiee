"use client";

import { createContext, useContext } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, unwrap, type paths } from "@/lib/api";

type User = paths["/api/me"]["get"]["responses"]["200"]["content"]["application/json"];
type LoginBody = NonNullable<paths["/api/auth/login"]["post"]["requestBody"]>["content"]["application/json"];
type RegisterBody = NonNullable<paths["/api/auth/register"]["post"]["requestBody"]>["content"]["application/json"];

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  login: (body: LoginBody) => Promise<User>;
  register: (body: RegisterBody) => Promise<User>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const me = useQuery({
    queryKey: ["me"],
    queryFn: async () => {
      try {
        return await unwrap(api.GET("/api/me"));
      } catch (err) {
        const status = (err as { status?: number }).status;
        if (status === 401) return null;
        throw err;
      }
    },
    retry: false,
  });

  const loginMutation = useMutation({
    mutationFn: (body: LoginBody) => unwrap(api.POST("/api/auth/login", { body })),
    onSuccess: (user) => {
      queryClient.setQueryData(["me"], user);
    },
  });

  const registerMutation = useMutation({
    mutationFn: (body: RegisterBody) => unwrap(api.POST("/api/auth/register", { body })),
    onSuccess: (user) => {
      queryClient.setQueryData(["me"], user);
    },
  });

  const logoutMutation = useMutation({
    mutationFn: async () => {
      await unwrap(api.POST("/api/auth/logout"));
    },
    onSuccess: () => {
      queryClient.setQueryData(["me"], null);
      queryClient.removeQueries({ queryKey: ["spaces"] });
    },
  });

  const value: AuthContextValue = {
    user: me.data ?? null,
    loading: me.isLoading,
    login: async (body) => loginMutation.mutateAsync(body),
    register: async (body) => registerMutation.mutateAsync(body),
    logout: async () => logoutMutation.mutateAsync(),
    refresh: async () => {
      await queryClient.invalidateQueries({ queryKey: ["me"] });
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
