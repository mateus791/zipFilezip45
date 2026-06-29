import { useCallback, useEffect, useState } from "react";
import { useLocation } from "wouter";
import { AdminGuard } from "@/lib/admin-guard";
import { AdminLayout } from "@/components/admin-layout";
import { adminApi, AdminUser, KycRequest } from "@/lib/admin-api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { CheckCircle, XCircle, Clock, Eye, X, ChevronDown, ChevronUp } from "lucide-react";

function formatDate(iso: string) {
  return new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" }).format(new Date(iso));
}

function KycStatusBadge({ status }: { status: string }) {
  if (status === "approved") return <Badge className="bg-green-500/10 text-green-600 border-green-500/20 hover:bg-green-500/10">Aprovado</Badge>;
  if (status === "pending") return <Badge className="bg-yellow-500/10 text-yellow-600 border-yellow-500/20 hover:bg-yellow-500/10">Pendente</Badge>;
  if (status === "rejected") return <Badge className="bg-red-500/10 text-red-600 border-red-500/20 hover:bg-red-500/10">Reprovado</Badge>;
  return <Badge variant="outline">Não enviado</Badge>;
}

function KycDetailModal({ request, onClose, onAction }: { request: KycRequest; onClose: () => void; onAction: () => void }) {
  const { toast } = useToast();
  const [rejectReason, setRejectReason] = useState("");
  const [showRejectInput, setShowRejectInput] = useState(false);
  const [loading, setLoading] = useState(false);
  const [activeImage, setActiveImage] = useState<string | null>(null);

  const handleApprove = async () => {
    setLoading(true);
    try {
      await adminApi.approveKyc(request.userId);
      toast({ title: "KYC aprovado!", description: `${request.userName} agora pode realizar movimentações.` });
      onAction();
      onClose();
    } catch (err) {
      toast({ title: "Erro", description: (err as Error).message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async () => {
    if (!rejectReason.trim()) {
      toast({ title: "Informe o motivo da reprovação", variant: "destructive" });
      return;
    }
    setLoading(true);
    try {
      await adminApi.rejectKyc(request.userId, rejectReason);
      toast({ title: "KYC reprovado", description: "O usuário foi notificado para reenviar a documentação." });
      onAction();
      onClose();
    } catch (err) {
      toast({ title: "Erro", description: (err as Error).message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 bg-card border border-border rounded-2xl w-full max-w-2xl max-h-[92vh] flex flex-col shadow-2xl">
        <div className="flex items-center justify-between p-5 border-b border-border">
          <div>
            <h2 className="font-semibold text-lg">{request.userName}</h2>
            <p className="text-sm text-muted-foreground">{request.userEmail} {request.userCpf ? `· CPF: ${request.userCpf}` : ""}</p>
          </div>
          <div className="flex items-center gap-2">
            <KycStatusBadge status={request.kycStatus} />
            <Button variant="ghost" size="icon" onClick={onClose}><X className="w-4 h-4" /></Button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          <p className="text-xs text-muted-foreground">Enviado em {formatDate(request.submittedAt)}</p>

          <div className="grid grid-cols-3 gap-3">
            {[
              { label: "Frente do doc.", data: request.frontDocData },
              { label: "Verso do doc.", data: request.backDocData },
              { label: "Selfie", data: request.selfieData },
            ].map(({ label, data }) => (
              <div key={label} className="space-y-1">
                <p className="text-xs text-muted-foreground font-medium">{label}</p>
                <div
                  className="border border-border rounded-lg overflow-hidden cursor-pointer hover:opacity-80 transition-opacity"
                  onClick={() => setActiveImage(data)}
                >
                  <img src={data} alt={label} className="w-full h-32 object-cover" />
                </div>
              </div>
            ))}
          </div>

          {request.kycRejectionReason && (
            <div className="p-3 rounded-lg bg-destructive/10 text-sm text-destructive">
              <span className="font-medium">Motivo anterior da reprovação: </span>{request.kycRejectionReason}
            </div>
          )}

          {request.kycStatus === "pending" && (
            <div className="space-y-3 pt-2 border-t border-border">
              <div className="flex gap-2">
                <Button
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white"
                  onClick={handleApprove}
                  disabled={loading}
                >
                  <CheckCircle className="w-4 h-4 mr-1.5" /> Aprovar KYC
                </Button>
                <Button
                  variant="destructive"
                  className="flex-1"
                  onClick={() => setShowRejectInput(!showRejectInput)}
                  disabled={loading}
                >
                  <XCircle className="w-4 h-4 mr-1.5" /> Reprovar KYC
                </Button>
              </div>

              {showRejectInput && (
                <div className="space-y-2">
                  <Input
                    placeholder="Motivo da reprovação (ex: documento ilegível)"
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                  />
                  <Button variant="destructive" className="w-full" onClick={handleReject} disabled={loading || !rejectReason.trim()}>
                    Confirmar Reprovação
                  </Button>
                </div>
              )}
            </div>
          )}

          {(request.kycStatus === "approved" || request.kycStatus === "rejected") && (
            <div className="pt-2 border-t border-border">
              <p className="text-sm text-muted-foreground text-center">
                {request.kycStatus === "approved" ? "KYC já aprovado." : "KYC reprovado — aguardando novo envio do usuário."}
              </p>
            </div>
          )}
        </div>
      </div>

      {activeImage && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-4" onClick={() => setActiveImage(null)}>
          <img src={activeImage} alt="Documento" className="max-w-full max-h-full rounded-xl object-contain" />
        </div>
      )}
    </div>
  );
}

function KycContent({ admin }: { admin: AdminUser }) {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [requests, setRequests] = useState<KycRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<KycRequest | null>(null);
  const [filter, setFilter] = useState<"all" | "pending" | "approved" | "rejected">("pending");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.listKyc();
      setRequests(res.requests);
    } catch {
      toast({ title: "Erro ao carregar KYC", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => { load(); }, [load]);

  const filtered = filter === "all" ? requests : requests.filter(r => r.kycStatus === filter);

  return (
    <AdminLayout admin={admin} onLogout={() => setLocation("/admin/login")}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Verificação KYC</h1>
          <p className="text-muted-foreground text-sm mt-1">Analise e aprove/reprove a documentação dos usuários.</p>
        </div>

        <div className="flex gap-2 flex-wrap">
          {(["pending", "approved", "rejected", "all"] as const).map(f => (
            <Button
              key={f}
              variant={filter === f ? "default" : "outline"}
              size="sm"
              onClick={() => setFilter(f)}
            >
              {f === "all" ? "Todos" : f === "pending" ? "Pendentes" : f === "approved" ? "Aprovados" : "Reprovados"}
              <span className="ml-1.5 text-xs opacity-70">
                ({f === "all" ? requests.length : requests.filter(r => r.kycStatus === f).length})
              </span>
            </Button>
          ))}
        </div>

        <Card>
          <CardContent className="p-0">
            {loading ? (
              <div className="p-8 text-center text-muted-foreground text-sm">Carregando...</div>
            ) : filtered.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground text-sm">
                {filter === "pending" ? "Nenhuma solicitação pendente." : "Nenhuma solicitação encontrada."}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border text-muted-foreground text-xs">
                      <th className="px-4 py-3 text-left font-medium">Usuário</th>
                      <th className="px-4 py-3 text-left font-medium hidden sm:table-cell">CPF</th>
                      <th className="px-4 py-3 text-left font-medium">Status</th>
                      <th className="px-4 py-3 text-left font-medium hidden md:table-cell">Enviado em</th>
                      <th className="px-4 py-3 text-center font-medium">Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((req) => (
                      <tr key={req.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                        <td className="px-4 py-3">
                          <div>
                            <p className="font-medium">{req.userName}</p>
                            <p className="text-xs text-muted-foreground">{req.userEmail}</p>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-muted-foreground hidden sm:table-cell">
                          {req.userCpf ?? <span className="text-muted-foreground/40">—</span>}
                        </td>
                        <td className="px-4 py-3">
                          <KycStatusBadge status={req.kycStatus} />
                        </td>
                        <td className="px-4 py-3 text-muted-foreground text-xs hidden md:table-cell whitespace-nowrap">
                          {formatDate(req.submittedAt)}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-8 px-3"
                            onClick={() => setSelected(req)}
                          >
                            <Eye className="w-3.5 h-3.5 mr-1.5" /> Analisar
                          </Button>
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

      {selected && (
        <KycDetailModal
          request={selected}
          onClose={() => setSelected(null)}
          onAction={load}
        />
      )}
    </AdminLayout>
  );
}

export default function AdminKyc() {
  return (
    <AdminGuard>
      {(admin) => <KycContent admin={admin} />}
    </AdminGuard>
  );
}
