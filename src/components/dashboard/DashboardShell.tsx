/**
 * components/dashboard/DashboardShell.tsx — Layout dashboard + redirection changement MDP obligatoire
 *
 * Changements : si user.must_change_password, accès réservé à /settings/change-password jusqu’à mise à jour.
 */

"use client";

import { type ReactNode, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AppSidebar } from "@/components/app-sidebar";
import { useAuthStore } from "@/lib/auth/store";

const CHANGE_PASSWORD_PATH = "/settings/change-password";

export function DashboardShell({ children }: Readonly<{ children: ReactNode }>) {
  const pathname = usePathname();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const isLoading = useAuthStore((s) => s.isLoading);

  useEffect(() => {
    if (isLoading || !user) return;
    const must = user.must_change_password === true;
    if (must && pathname !== CHANGE_PASSWORD_PATH) {
      router.replace(CHANGE_PASSWORD_PATH);
    }
  }, [isLoading, user, pathname, router]);

  return (
    <div className="flex min-h-screen">
      <AppSidebar />
      <div className="flex-1 min-w-0 flex flex-col">{children}</div>
    </div>
  );
}
