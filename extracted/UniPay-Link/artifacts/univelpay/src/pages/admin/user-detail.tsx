import { useEffect, useState } from "react";
import { adminApi, AdminTransaction, AdminUser } from "@/lib/admin-api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import {
  X, Pencil, ArrowDownLeft, ArrowUpRight, ShieldCheck, Calendar, Mail, Phone, CreditCard, Wallet,
} from "lucide-react";

interface Props {
  userId: number;
  initialMode?: "view" | "edit";
  onClose: () => void;
  onUpdated: () => void;
}

function formatDate(iso: string) {
  return new Intl.DateTimeFormat("pt-BR", { dateStyle: "long", timeStyle: "short" }).format(new Date(iso));
}

function formatDateShort(iso: string) {
  return new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" }).format(new Date(iso));
}

export function UserDetailModal({ userId, initialMode = "view", onClose, onUpdated }: Props) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [user, setUser] = useState<AdminUser | null>(null);
  const [transactions, setTransactions] = useState<AdminTransaction[]>([]);
  const [mode, setMode] = useState<"view" | "edit">(initialMode);

  const [form, setForm] = useState({ name: "", email: "", cpf: "", phone: "", balance: "", isAdmin: false });

  const load = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getUser(userId);
      setUser(res.user);
      setTransactions(res.transactions);
      setForm({
        name: res.user.name,
        email: res.user.email,
        cpf: res.user.cpf ?? "",
        phone: res.user.phone ?? "",
        balance: res.user.balance.toFixed(2),
        isAdmin: res.user.isAdmin,
      });
    } catch {
      toast({ title: "Erro ao carregar usuário", variant: "destructive" });
      onClose();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [userId]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await adminApi.updateUser(userId, {
        name: form.name,
        email: form.email,
        cpf: form.cpf || null,
        phone: form.phone || null,
        balance: parseFloat(form.balance),
        isAdmin: form.isAdmin,
      });
      toast({ title: "Usuário atualizado com sucesso" });
      onUpdated();
      await load();
      setMode("view");
    } catch (err) {
      toast({ title: "Erro ao atualizar", description: (err as Error).message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 bg-card border border-border rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <div className="flex items-center gap-3">
            {user && (
              <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold">
                {user.name.charAt(0).toUpperCase()}
              </div>
            )}
            <div>
              <h2 className="font-semibold text-lg">{loading ? "Carregando..." : user?.name}</h2>
              {user?.isAdmin && (
                <Badge variant="outline" className="text-xs text-primary border-primary/30 gap-1 mt-0.5">
                  <ShieldCheck className="w-3 h-3" /> Administrador
                </Badge>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            {!loading && mode === "view" && (
              <Button variant="outline" size="sm" onClick={() => setMode("edit")}>
                <Pencil className="w-3.5 h-3.5 mr-1.5" /> Editar
              </Button>
            )}
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {loading ? (
            <div className="space-y-3">
              {[...Array(4)].map((_, i) => <div key={i} className="h-10 bg-muted rounded animate-pulse" />)}
            </div>
          ) : mode === "view" && user ? (
            <>
              {/* Profile info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <InfoRow icon={Mail} label="Email" value={user.email} />
                <InfoRow icon={CreditCard} label="CPF" value={user.cpf ?? "—"} />
                <InfoRow icon={Phone} label="Telefone" value={user.phone ?? "—"} />
                <InfoRow icon={Wallet} label="Saldo" value={user.formattedBalance} highlight />
                <InfoRow icon={Calendar} label="Cadastro" value={formatDate(user.createdAt)} />
                <InfoRow icon={Calendar} label="Última atualização" value={formatDate(user.updatedAt)} />
              </div>

              {/* Transactions */}
              <div>
                <h3 className="text-sm font-semibold mb-3">Histórico de Transações <span className="text-muted-foreground font-normal">({transactions.length})</span></h3>
                {transactions.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Nenhuma transação registrada.</p>
                ) : (
                  <div className="space-y-2">
                    {transactions.map((tx) => (
                      <div key={tx.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/40 gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${tx.type === "credit" ? "bg-green-500/10 text-green-500" : "bg-red-500/10 text-red-500"}`}>
                            {tx.type === "credit"
                              ? <ArrowDownLeft className="w-4 h-4" />
                              : <ArrowUpRight className="w-4 h-4" />}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-medium truncate">{tx.description}</p>
                            {tx.counterpartyName && (
                              <p className="text-xs text-muted-foreground truncate">{tx.counterpartyName}</p>
                            )}
                            <p className="text-xs text-muted-foreground">{formatDateShort(tx.createdAt)}</p>
                          </div>
                        </div>
                        <span className={`font-bold tabular-nums shrink-0 text-sm ${tx.type === "credit" ? "text-green-500" : "text-red-500"}`}>
                          {tx.type === "credit" ? "+" : "-"}{tx.formattedAmount}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          ) : mode === "edit" ? (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Nome</Label>
                  <Input value={form.name} onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))} />
                </div>
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input type="email" value={form.email} onChange={(e) => setForm(f => ({ ...f, email: e.target.value }))} />
                </div>
                <div className="space-y-2">
                  <Label>CPF</Label>
                  <Input value={form.cpf} onChange={(e) => setForm(f => ({ ...f, cpf: e.target.value }))} placeholder="000.000.000-00" />
                </div>
                <div className="space-y-2">
                  <Label>Telefone</Label>
                  <Input value={form.phone} onChange={(e) => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="+55 11 99999-9999" />
                </div>
                <div className="space-y-2">
                  <Label>Saldo (R$)</Label>
                  <Input
                    type="number"
                    step="0.01"
                    min="0"
                    value={form.balance}
                    onChange={(e) => setForm(f => ({ ...f, balance: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Permissão de Administrador</Label>
                  <div className="flex items-center gap-3 pt-2">
                    <Switch
                      checked={form.isAdmin}
                      onCheckedChange={(v) => setForm(f => ({ ...f, isAdmin: v }))}
                    />
                    <span className="text-sm text-muted-foreground">{form.isAdmin ? "Administrador" : "Usuário comum"}</span>
                  </div>
                </div>
              </div>
            </div>
          ) : null}
        </div>

        {/* Footer */}
        {mode === "edit" && (
          <div className="p-4 border-t border-border flex gap-3 justify-end">
            <Button variant="outline" onClick={() => setMode("view")} disabled={saving}>
              Cancelar
            </Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving ? "Salvando..." : "Salvar alterações"}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

function InfoRow({ icon: Icon, label, value, highlight }: { icon: React.ElementType; label: string; value: string; highlight?: boolean }) {
  return (
    <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/40">
      <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center shrink-0">
        <Icon className="w-4 h-4 text-muted-foreground" />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className={`text-sm font-medium truncate ${highlight ? "text-primary" : ""}`}>{value}</p>
      </div>
    </div>
  );
}
