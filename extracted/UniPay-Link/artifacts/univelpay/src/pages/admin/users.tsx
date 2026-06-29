import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
import { AdminGuard } from "@/lib/admin-guard";
import { AdminLayout } from "@/components/admin-layout";
import { adminApi, AdminUser } from "@/lib/admin-api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, Eye, Pencil, Trash2, ShieldCheck } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { UserDetailModal } from "./user-detail";

function formatDate(iso: string) {
  return new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" }).format(new Date(iso));
}

function UsersContent({ admin }: { admin: AdminUser }) {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [mode, setMode] = useState<"view" | "edit">("view");
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchUsers = useCallback(async (q: string) => {
    setLoading(true);
    try {
      const res = await adminApi.listUsers(q || undefined);
      setUsers(res.users);
      setTotal(res.total);
    } catch {
      toast({ title: "Erro ao carregar usuários", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchUsers("");
  }, [fetchUsers]);

  const handleSearch = (value: string) => {
    setSearch(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => fetchUsers(value), 350);
  };

  const handleDelete = async (user: AdminUser) => {
    if (!confirm(`Tem certeza que deseja excluir "${user.name}"? Esta ação não pode ser desfeita.`)) return;
    try {
      await adminApi.deleteUser(user.id);
      toast({ title: "Usuário excluído com sucesso" });
      fetchUsers(search);
    } catch (err) {
      toast({ title: "Erro ao excluir", description: (err as Error).message, variant: "destructive" });
    }
  };

  return (
    <AdminLayout admin={admin} onLogout={() => setLocation("/admin/login")}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Usuários</h1>
            <p className="text-muted-foreground text-sm mt-1">{total} {total === 1 ? "usuário cadastrado" : "usuários cadastrados"}</p>
          </div>
        </div>

        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-sm font-medium text-muted-foreground">Buscar usuários</CardTitle>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Nome, email ou CPF..."
                className="pl-9"
                value={search}
                onChange={(e) => handleSearch(e.target.value)}
              />
            </div>
          </CardHeader>

          <CardContent className="p-0">
            {loading ? (
              <div className="p-8 text-center text-muted-foreground text-sm">Carregando...</div>
            ) : users.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground text-sm">Nenhum usuário encontrado</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border text-muted-foreground text-xs">
                      <th className="px-4 py-3 text-left font-medium">Nome</th>
                      <th className="px-4 py-3 text-left font-medium hidden sm:table-cell">Email</th>
                      <th className="px-4 py-3 text-left font-medium hidden md:table-cell">CPF</th>
                      <th className="px-4 py-3 text-right font-medium">Saldo</th>
                      <th className="px-4 py-3 text-left font-medium hidden lg:table-cell">Cadastro</th>
                      <th className="px-4 py-3 text-center font-medium">Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user) => (
                      <tr key={user.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold shrink-0">
                              {user.name.charAt(0).toUpperCase()}
                            </div>
                            <div className="min-w-0">
                              <p className="font-medium truncate max-w-[120px]">{user.name}</p>
                              {user.isAdmin && (
                                <Badge variant="outline" className="text-[10px] px-1 py-0 h-4 gap-0.5 text-primary border-primary/30">
                                  <ShieldCheck className="w-2.5 h-2.5" /> Admin
                                </Badge>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-muted-foreground hidden sm:table-cell">
                          <span className="truncate block max-w-[180px]">{user.email}</span>
                        </td>
                        <td className="px-4 py-3 text-muted-foreground hidden md:table-cell">
                          {user.cpf ?? <span className="text-muted-foreground/40">—</span>}
                        </td>
                        <td className="px-4 py-3 text-right font-medium tabular-nums">
                          {user.formattedBalance}
                        </td>
                        <td className="px-4 py-3 text-muted-foreground text-xs hidden lg:table-cell whitespace-nowrap">
                          {formatDate(user.createdAt)}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-center gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-muted-foreground hover:text-foreground"
                              onClick={() => { setSelectedUserId(user.id); setMode("view"); }}
                              title="Ver perfil"
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-muted-foreground hover:text-foreground"
                              onClick={() => { setSelectedUserId(user.id); setMode("edit"); }}
                              title="Editar"
                            >
                              <Pencil className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-muted-foreground hover:text-destructive"
                              onClick={() => handleDelete(user)}
                              title="Excluir"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {selectedUserId !== null && (
        <UserDetailModal
          userId={selectedUserId}
          initialMode={mode}
          onClose={() => setSelectedUserId(null)}
          onUpdated={() => fetchUsers(search)}
        />
      )}
    </AdminLayout>
  );
}

export default function AdminUsers() {
  return (
    <AdminGuard>
      {(admin) => <UsersContent admin={admin} />}
    </AdminGuard>
  );
}
