import { ReactNode, useEffect, useState } from "react";
import { useLocation } from "wouter";
import { adminApi, AdminUser } from "./admin-api";

interface AdminGuardProps {
  children: (admin: AdminUser) => ReactNode;
}

export function AdminGuard({ children }: AdminGuardProps) {
  const [, setLocation] = useLocation();
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi.me()
      .then(({ admin }) => setAdmin(admin))
      .catch(() => setLocation("/admin/login"))
      .finally(() => setLoading(false));
  }, [setLocation]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-muted-foreground text-sm">Carregando...</div>
      </div>
    );
  }

  if (!admin) return null;
  return <>{children(admin)}</>;
}
