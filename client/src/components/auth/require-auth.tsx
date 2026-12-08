import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";

import { useAuth } from "@/lib/auth";

export function RequireAuth({ children }: { children: ReactNode }) {
  const { status, user } = useAuth();
  const location = useLocation();

  if (status === "loading") return null;
  if (!user) {
    return <Navigate to="/login" state={{ from: `${location.pathname}${location.search}` }} replace />;
  }

  return <>{children}</>;
}

export function RequireStaff({ children }: { children: ReactNode }) {
  const { status, user, isStaff } = useAuth();
  const location = useLocation();

  if (status === "loading") return null;
  if (!user) {
    return <Navigate to="/admin/login" state={{ from: `${location.pathname}${location.search}` }} replace />;
  }
  if (!isStaff) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}
