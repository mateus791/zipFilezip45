import { ReactNode, useState } from "react";
import { Link, useLocation } from "wouter";
import { AdminUser } from "@/lib/admin-api";
import { LayoutDashboard, Users, LogOut, Menu, ShieldCheck, FileCheck, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { adminApi } from "@/lib/admin-api";
import { useToast } from "@/hooks/use-toast";

interface AdminLayoutProps {
  children: ReactNode;
  admin: AdminUser;
  onLogout?: () => void;
}

export function AdminLayout({ children, admin, onLogout }: AdminLayoutProps) {
  const [location] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { toast } = useToast();

  const handleLogout = async () => {
    try {
      await adminApi.logout();
      onLogout?.();
    } catch {
      toast({ title: "Erro ao sair", variant: "destructive" });
    }
  };

  const navItems = [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin/users", label: "Usuários", icon: Users },
    { href: "/admin/kyc", label: "Verificação KYC", icon: FileCheck },
    { href: "/admin/pix-integrations", label: "Integrações PIX", icon: Zap },
  ];

  const Sidebar = () => (
    <aside className="w-64 border-r border-border flex flex-col bg-card min-h-screen shrink-0">
      <div className="p-6 border-b border-border">
        <div className="flex items-center gap-2 text-primary font-bold text-xl tracking-tighter">
          <div className="w-7 h-7 bg-primary rounded-lg flex items-center justify-center">
            <div className="w-3.5 h-3.5 bg-background rounded-sm" />
          </div>
          UNIVELPAY
        </div>
        <div className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
          <ShieldCheck className="w-3.5 h-3.5 text-primary" />
          Painel Administrativo
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = location === item.href;
          return (
            <Link key={item.href} href={item.href}>
              <div
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors cursor-pointer text-sm ${
                  active
                    ? "bg-primary/10 text-primary font-medium"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
                onClick={() => setMobileOpen(false)}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </div>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-border">
        <div className="mb-3 px-3">
          <p className="text-xs font-medium truncate">{admin.name}</p>
          <p className="text-xs text-muted-foreground truncate">{admin.email}</p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-start text-muted-foreground hover:text-destructive hover:bg-destructive/10 text-sm"
          onClick={handleLogout}
        >
          <LogOut className="w-4 h-4 mr-2" />
          Sair
        </Button>
      </div>
    </aside>
  );

  return (
    <div className="min-h-screen bg-background text-foreground flex">
      <div className="hidden md:flex">
        <Sidebar />
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <div className="relative z-10">
            <Sidebar />
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="md:hidden flex items-center gap-3 p-4 border-b border-border">
          <Button variant="ghost" size="icon" onClick={() => setMobileOpen(true)}>
            <Menu className="w-5 h-5" />
          </Button>
          <span className="font-bold text-primary tracking-tighter">UNIVELPAY</span>
          <span className="text-xs text-muted-foreground ml-auto">Admin</span>
        </header>

        <main className="flex-1 overflow-y-auto">
          <div className="max-w-6xl mx-auto p-4 md:p-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
