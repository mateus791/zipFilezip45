import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { AdminLayout } from "@/components/admin-layout";
import { AdminGuard } from "@/lib/admin-guard";
import { adminApi, AdminStats, AdminUser } from "@/lib/admin-api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, ArrowRightLeft, TrendingUp, UserPlus } from "lucide-react";

function StatCard({ title, value, subtitle, icon: Icon, color }: {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ElementType;
  color: string;
}) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-muted-foreground">{title}</p>
            <p className="text-2xl font-bold mt-1">{value}</p>
            {subtitle && <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>}
          </div>
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
            <Icon className="w-5 h-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function DashboardContent({ admin }: { admin: AdminUser }) {
  const [, setLocation] = useLocation();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi.stats()
      .then(setStats)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <AdminLayout admin={admin} onLogout={() => setLocation("/admin/login")}>
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground text-sm mt-1">Visão geral da plataforma UNIVELPAY</p>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <Card key={i}>
                <CardContent className="p-6">
                  <div className="h-12 bg-muted rounded animate-pulse" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard
              title="Total de Usuários"
              value={stats?.totalUsers ?? 0}
              icon={Users}
              color="bg-blue-500/10 text-blue-500"
            />
            <StatCard
              title="Total de Transações"
              value={stats?.totalTransactions ?? 0}
              icon={ArrowRightLeft}
              color="bg-purple-500/10 text-purple-500"
            />
            <StatCard
              title="Volume Total"
              value={stats?.formattedVolume ?? "R$ 0,00"}
              subtitle="em créditos"
              icon={TrendingUp}
              color="bg-green-500/10 text-green-500"
            />
            <StatCard
              title="Novos Hoje"
              value={stats?.newUsersToday ?? 0}
              subtitle="novos cadastros"
              icon={UserPlus}
              color="bg-orange-500/10 text-orange-500"
            />
          </div>
        )}

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Acesso Rápido</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              onClick={() => setLocation("/admin/users")}
              className="flex items-center gap-3 p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors text-left"
            >
              <div className="w-9 h-9 bg-primary/10 rounded-lg flex items-center justify-center">
                <Users className="w-4 h-4 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium">Gerenciar Usuários</p>
                <p className="text-xs text-muted-foreground">Buscar, editar e excluir contas</p>
              </div>
            </button>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}

export default function AdminDashboard() {
  return (
    <AdminGuard>
      {(admin) => <DashboardContent admin={admin} />}
    </AdminGuard>
  );
}
