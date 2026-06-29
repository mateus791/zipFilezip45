import { useCallback, useEffect, useState } from "react";
import { useLocation } from "wouter";
import { AdminGuard } from "@/lib/admin-guard";
import { AdminLayout } from "@/components/admin-layout";
import { adminApi, AdminUser, PixProvider } from "@/lib/admin-api";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { Plus, Pencil, Trash2, X, Zap, CheckCircle, Globe, Key } from "lucide-react";

const PRESET_PROVIDERS = [
  { name: "PagPay", slug: "pagpay", baseUrl: "https://api.pagpay.com.br/v1", hint: "Liquidante PIX — PagPay" },
  { name: "Celcoin", slug: "celcoin", baseUrl: "https://sandbox.openfinance.celcoin.dev", hint: "Celcoin Open Finance" },
  { name: "BancoBS2", slug: "bs2", baseUrl: "https://api.bs2.com/pix/v1", hint: "Banco BS2 — Liquidante PIX" },
  { name: "Genial", slug: "genial", baseUrl: "https://api.genial.com.vc/pix/v1", hint: "Genial Invest — PIX" },
];

interface FormState {
  name: string;
  slug: string;
  baseUrl: string;
  clientId: string;
  clientSecret: string;
  webhookSecret: string;
  environment: "sandbox" | "production";
}

const EMPTY_FORM: FormState = {
  name: "",
  slug: "",
  baseUrl: "",
  clientId: "",
  clientSecret: "",
  webhookSecret: "",
  environment: "sandbox",
};

function ProviderForm({
  initial,
  onSave,
  onCancel,
  saving,
}: {
  initial: FormState;
  onSave: (f: FormState) => void;
  onCancel: () => void;
  saving: boolean;
}) {
  const [form, setForm] = useState(initial);
  const set = (k: keyof FormState) => (v: string) => setForm(f => ({ ...f, [k]: v }));

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Nome do provedor</Label>
          <Input value={form.name} onChange={e => set("name")(e.target.value)} placeholder="ex: PagPay" />
        </div>
        <div className="space-y-2">
          <Label>Slug (identificador único)</Label>
          <Input value={form.slug} onChange={e => set("slug")(e.target.value.toLowerCase().replace(/\s/g, "-"))} placeholder="ex: pagpay" />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label>URL Base da API</Label>
          <Input value={form.baseUrl} onChange={e => set("baseUrl")(e.target.value)} placeholder="https://api.provedor.com/v1" />
        </div>
        <div className="space-y-2">
          <Label>Client ID</Label>
          <Input value={form.clientId} onChange={e => set("clientId")(e.target.value)} placeholder="client_id" />
        </div>
        <div className="space-y-2">
          <Label>Client Secret</Label>
          <Input type="password" value={form.clientSecret} onChange={e => set("clientSecret")(e.target.value)} placeholder="client_secret" />
        </div>
        <div className="space-y-2">
          <Label>Webhook Secret</Label>
          <Input type="password" value={form.webhookSecret} onChange={e => set("webhookSecret")(e.target.value)} placeholder="webhook_secret" />
        </div>
        <div className="space-y-2">
          <Label>Ambiente</Label>
          <div className="flex gap-2">
            {(["sandbox", "production"] as const).map(env => (
              <Button
                key={env}
                type="button"
                variant={form.environment === env ? "default" : "outline"}
                size="sm"
                onClick={() => setForm(f => ({ ...f, environment: env }))}
              >
                {env === "sandbox" ? "Sandbox" : "Produção"}
              </Button>
            ))}
          </div>
        </div>
      </div>
      <div className="flex gap-2 justify-end">
        <Button variant="outline" onClick={onCancel} disabled={saving}>Cancelar</Button>
        <Button onClick={() => onSave(form)} disabled={saving || !form.name || !form.slug}>
          {saving ? "Salvando..." : "Salvar"}
        </Button>
      </div>
    </div>
  );
}

function PixIntegrationsContent({ admin }: { admin: AdminUser }) {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [providers, setProviders] = useState<PixProvider[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.listPixProviders();
      setProviders(res.providers);
    } catch {
      toast({ title: "Erro ao carregar provedores", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => { load(); }, [load]);

  const handleCreate = async (form: FormState) => {
    setSaving(true);
    try {
      await adminApi.createPixProvider(form);
      toast({ title: "Provedor adicionado com sucesso" });
      setShowForm(false);
      await load();
    } catch (err) {
      toast({ title: "Erro", description: (err as Error).message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async (id: number, form: FormState) => {
    setSaving(true);
    try {
      await adminApi.updatePixProvider(id, form);
      toast({ title: "Provedor atualizado" });
      setEditId(null);
      await load();
    } catch (err) {
      toast({ title: "Erro", description: (err as Error).message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (p: PixProvider) => {
    try {
      await adminApi.updatePixProvider(p.id, { isActive: !p.isActive });
      toast({ title: p.isActive ? "Provedor desativado" : "Provedor ativado" });
      await load();
    } catch (err) {
      toast({ title: "Erro", description: (err as Error).message, variant: "destructive" });
    }
  };

  const handleDelete = async (p: PixProvider) => {
    if (!confirm(`Excluir "${p.name}"?`)) return;
    try {
      await adminApi.deletePixProvider(p.id);
      toast({ title: "Provedor removido" });
      await load();
    } catch (err) {
      toast({ title: "Erro", description: (err as Error).message, variant: "destructive" });
    }
  };

  return (
    <AdminLayout admin={admin} onLogout={() => setLocation("/admin/login")}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Integrações PIX</h1>
            <p className="text-muted-foreground text-sm mt-1">Configure os provedores/liquidantes PIX.</p>
          </div>
          <Button onClick={() => { setShowForm(true); setEditId(null); }} disabled={showForm}>
            <Plus className="w-4 h-4 mr-1.5" /> Adicionar
          </Button>
        </div>

        {!showForm && providers.length === 0 && !loading && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Provedores Sugeridos</CardTitle>
              <CardDescription>Clique em um preset para pré-preencher o formulário.</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {PRESET_PROVIDERS.map(p => (
                <button
                  key={p.slug}
                  onClick={() => setShowForm(true)}
                  className="flex items-center gap-3 p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors text-left"
                >
                  <div className="w-9 h-9 bg-primary/10 rounded-lg flex items-center justify-center shrink-0">
                    <Zap className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">{p.name}</p>
                    <p className="text-xs text-muted-foreground">{p.hint}</p>
                  </div>
                </button>
              ))}
            </CardContent>
          </Card>
        )}

        {showForm && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Novo Provedor PIX</CardTitle>
            </CardHeader>
            <CardContent>
              <ProviderForm
                initial={EMPTY_FORM}
                onSave={handleCreate}
                onCancel={() => setShowForm(false)}
                saving={saving}
              />
            </CardContent>
          </Card>
        )}

        {providers.length > 0 && (
          <Card>
            <CardContent className="p-0">
              <div className="divide-y divide-border">
                {providers.map(p => (
                  <div key={p.id}>
                    {editId === p.id ? (
                      <div className="p-4">
                        <ProviderForm
                          initial={{
                            name: p.name,
                            slug: p.slug,
                            baseUrl: p.baseUrl,
                            clientId: p.clientId,
                            clientSecret: "",
                            webhookSecret: "",
                            environment: p.environment as "sandbox" | "production",
                          }}
                          onSave={(form) => handleUpdate(p.id, form)}
                          onCancel={() => setEditId(null)}
                          saving={saving}
                        />
                      </div>
                    ) : (
                      <div className="flex items-center gap-3 p-4">
                        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                          <Zap className="w-5 h-5 text-primary" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="font-medium text-sm">{p.name}</p>
                            <Badge variant="outline" className="text-xs">{p.slug}</Badge>
                            <Badge variant={p.environment === "production" ? "default" : "secondary"} className="text-xs">
                              {p.environment === "production" ? "Produção" : "Sandbox"}
                            </Badge>
                            {p.isActive && (
                              <Badge className="bg-green-500/10 text-green-600 border-green-500/20 text-xs hover:bg-green-500/10">
                                <CheckCircle className="w-3 h-3 mr-1" /> Ativo
                              </Badge>
                            )}
                          </div>
                          {p.baseUrl && (
                            <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1 truncate">
                              <Globe className="w-3 h-3 shrink-0" /> {p.baseUrl}
                            </p>
                          )}
                          {p.clientId && (
                            <p className="text-xs text-muted-foreground flex items-center gap-1 truncate">
                              <Key className="w-3 h-3 shrink-0" /> {p.clientId}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <Switch
                            checked={p.isActive}
                            onCheckedChange={() => handleToggleActive(p)}
                            title={p.isActive ? "Desativar" : "Ativar"}
                          />
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setEditId(p.id)}>
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => handleDelete(p)}>
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {loading && (
          <div className="space-y-3">
            {[1, 2].map(i => <div key={i} className="h-20 bg-muted rounded-xl animate-pulse" />)}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}

export default function AdminPixIntegrations() {
  return (
    <AdminGuard>
      {(admin) => <PixIntegrationsContent admin={admin} />}
    </AdminGuard>
  );
}
