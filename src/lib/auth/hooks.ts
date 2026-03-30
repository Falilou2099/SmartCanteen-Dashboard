/**
 * lib/auth/hooks.ts — Auth hooks: useAuth, usePermission, useCurrentUser
 */

"use client";

import { useCallback } from "react";
import Cookies from "js-cookie";
import { useAuthStore } from "./store";
import { loginApi, logoutApi } from "@/lib/api/auth";
import type { Permission, Role, ROLE_PERMISSIONS } from "@/types";
import { ROLE_PERMISSIONS as PERMS } from "@/types";

export function useCurrentUser() {
  return useAuthStore((s) => s.user);
}

export function useIsAuthenticated() {
  return useAuthStore((s) => s.isAuthenticated);
}

export function usePermission(permission: Permission): boolean {
  const user = useCurrentUser();
  if (!user) return false;
  return PERMS[user.role]?.includes(permission) ?? false;
}

export function useHasRole(...roles: Role[]): boolean {
  const user = useCurrentUser();
  if (!user) return false;
  return roles.includes(user.role);
}

export function useAuth() {
  const { setAuth, logout: storeLogout, isLoading, isAuthenticated, user } = useAuthStore();

  const login = useCallback(
    async (email: string, password: string) => {
      const res = await loginApi(email, password);
      setAuth(res.user, res.access_token);
      Cookies.set("has_refresh_token", "1", { sameSite: "lax" });
      Cookies.set("refresh_token", res.refresh_token, { sameSite: "lax" });
      return res.user;
    },
    [setAuth]
  );

  const logout = useCallback(async () => {
    const refreshToken = Cookies.get("refresh_token");
    try {
      if (refreshToken) {
        await logoutApi(refreshToken);
      }
    } catch {
      /* ignore logout errors */
    } finally {
      storeLogout();
      Cookies.remove("has_refresh_token");
      Cookies.remove("refresh_token");
    }
  }, [storeLogout]);

  return { login, logout, isLoading, isAuthenticated, user };
}
