import { useEffect, useState } from "react";
import { useGetAccountSummary, getGetAccountSummaryQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { ArrowDownLeft, ArrowUpRight, Send, QrCode, ListOrdered, Wallet, AlertTriangle, CheckCircle, Clock, XCircle } from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/format";
import { Skeleton } from "@/components/ui/skeleton";

type KycStatus = "not_submitted" | "pending" | "approved" | "rejected";

function KycBanner({ status, rejectionReason }: { status: KycStatus; rejectionReason?: string | null }) {
  if (status === "approved") return null;

  if (status === "not_submitted") {
    return (
      <div className="flex items-center gap-3 p-4 rounded-xl bg-yellow-500/10 border border-yellow-500/20">
        <AlertTriangle className="w-5 h-5 text-yellow-500 shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-yellow-700 dark:text-yellow-400">Verificação de identidade pendente</p>
          <p className="text-xs text-muted-foreground mt-0.5">Envie seus documentos para liberar movimentações PIX.</p>
        </div>
        <Link href="/kyc">
          <Button size="sm" variant="outline" className="shrink-0 border-yellow-500/40 hover:bg-yellow-500/10 text-yellow-700 dark:text-yellow-400">
            Verificar agora
          </Button>
        </Link>
      </div>
    );
  }

  if (status === "pending") {
    return (
      <div className="flex items-center gap-3 p-4 rounded-xl bg-blue-500/10 border border-blue-500/20">
        <Clock className="w-5 h-5 text-blue-500 shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-blue-700 dark:text-blue-400">Documentação em análise</p>
          <p className="text-xs text-muted-foreground mt-0.5">Aguardando aprovação. PIX liberado após verificação.</p>
        </div>
      </div>
    );
  }

  if (status === "rejected") {
    return (
      <div className="flex items-center gap-3 p-4 rounded-xl bg-destructive/10 border border-destructive/20">
        <XCircle className="w-5 h-5 text-destructive shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-destructive">Documentação reprovada</p>
          {rejectionReason && <p className="text-xs text-muted-foreground mt-0.5">Motivo: {rejectionReason}</p>}
        </div>
        <Link href="/kyc">
          <Button size="sm" variant="destructive" className="shrink-0">
            Reenviar docs
          </Button>
        </Link>
      </div>
    );
  }

  return null;
}

export default function Dashboard() {
  const { data: summary, isLoading } = useGetAccountSummary({
    query: { queryKey: getGetAccountSummaryQueryKey() },
  });

  const [kycStatus, setKycStatus] = useState<KycStatus | null>(null);
  const [kycRejection, setKycRejection] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/kyc/status", { credentials: "include" })
      .then(r => r.json())
      .then(d => {
        setKycStatus(d.kycStatus ?? "not_submitted");
        setKycRejection(d.kycRejectionReason ?? null);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Início</h1>

      {kycStatus && kycStatus !== "approved" && (
        <KycBanner status={kycStatus} rejectionReason={kycRejection} />
      )}

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="md:col-span-2 bg-gradient-to-br from-primary/10 to-transparent border-primary/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Wallet className="w-4 h-4" />
              Saldo Disponível
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-10 w-48" />
            ) : (
              <div className="text-4xl font-bold text-foreground">
                {summary?.formattedBalance || formatCurrency(0)}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Movimentação</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2 text-sm">
                <div className="p-1 rounded bg-emerald-500/20 text-emerald-500">
                  <ArrowDownLeft className="w-3 h-3" />
                </div>
                Entradas
              </div>
              <div className="font-medium text-emerald-500">
                {isLoading ? <Skeleton className="h-5 w-20" /> : summary?.formattedTotalIn || formatCurrency(0)}
              </div>
            </div>
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2 text-sm">
                <div className="p-1 rounded bg-destructive/20 text-destructive">
                  <ArrowUpRight className="w-3 h-3" />
                </div>
                Saídas
              </div>
              <div className="font-medium text-destructive">
                {isLoading ? <Skeleton className="h-5 w-20" /> : summary?.formattedTotalOut || formatCurrency(0)}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <Link href="/pix/transfer">
          <Button variant="outline" className="w-full h-24 flex-col gap-2 bg-card hover:bg-muted/50 border-border">
            <Send className="w-6 h-6 text-primary" />
            <span>Enviar PIX</span>
          </Button>
        </Link>
        <Link href="/pix/charge">
          <Button variant="outline" className="w-full h-24 flex-col gap-2 bg-card hover:bg-muted/50 border-border">
            <QrCode className="w-6 h-6 text-primary" />
            <span>Cobrar PIX</span>
          </Button>
        </Link>
        <Link href="/extrato">
          <Button variant="outline" className="w-full h-24 flex-col gap-2 bg-card hover:bg-muted/50 border-border">
            <ListOrdered className="w-6 h-6 text-primary" />
            <span>Ver Extrato</span>
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Últimas Transações</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : summary?.recentTransactions?.length ? (
            <div className="divide-y divide-border">
              {summary.recentTransactions.map((tx) => (
                <div key={tx.id} className="py-4 flex justify-between items-center first:pt-0 last:pb-0">
                  <div className="flex items-center gap-4">
                    <div className={`p-2 rounded-full ${tx.type === 'credit' ? 'bg-emerald-500/20 text-emerald-500' : 'bg-destructive/20 text-destructive'}`}>
                      {tx.type === 'credit' ? <ArrowDownLeft className="w-5 h-5" /> : <ArrowUpRight className="w-5 h-5" />}
                    </div>
                    <div>
                      <div className="font-medium text-foreground">{tx.description}</div>
                      <div className="text-xs text-muted-foreground">{formatDate(tx.createdAt)}</div>
                    </div>
                  </div>
                  <div className={`font-medium ${tx.type === 'credit' ? 'text-emerald-500' : 'text-foreground'}`}>
                    {tx.type === 'credit' ? '+' : '-'}{tx.formattedAmount || formatCurrency(tx.amount)}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              Nenhuma transação recente.
            </div>
          )}
          {summary?.recentTransactions && summary.recentTransactions.length > 0 && (
            <div className="mt-4 pt-4 border-t border-border text-center">
              <Link href="/extrato">
                <Button variant="link" className="text-primary hover:text-primary/80">
                  Ver extrato completo
                </Button>
              </Link>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
