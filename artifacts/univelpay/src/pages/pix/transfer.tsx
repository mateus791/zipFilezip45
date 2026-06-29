import { useEffect, useState } from "react";
import { useSendPixTransfer, getGetAccountSummaryQueryKey, getGetBalanceQueryKey, getListTransactionsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { useLocation, Link } from "wouter";
import { AlertTriangle, ShieldCheck } from "lucide-react";

function useKycStatus() {
  const [status, setStatus] = useState<string | null>(null);
  useEffect(() => {
    fetch("/api/kyc/status", { credentials: "include" })
      .then(r => r.json())
      .then(d => setStatus(d.kycStatus ?? "not_submitted"))
      .catch(() => setStatus("not_submitted"));
  }, []);
  return status;
}

export default function PixTransfer() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();
  const sendTransfer = useSendPixTransfer();
  const kycStatus = useKycStatus();

  const [pixKey, setPixKey] = useState("");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseFloat(amount.replace(',', '.'));

    if (isNaN(numAmount) || numAmount <= 0) {
      toast({ title: "Valor inválido", description: "Digite um valor maior que zero.", variant: "destructive" });
      return;
    }

    if (!pixKey.trim()) {
      toast({ title: "Chave PIX obrigatória", description: "Digite a chave PIX do recebedor.", variant: "destructive" });
      return;
    }

    sendTransfer.mutate(
      { data: { pixKey, amount: numAmount, description: description || null } },
      {
        onSuccess: () => {
          toast({ title: "Transferência realizada", description: "O PIX foi enviado com sucesso." });
          queryClient.invalidateQueries({ queryKey: getGetAccountSummaryQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetBalanceQueryKey() });
          queryClient.invalidateQueries({ queryKey: getListTransactionsQueryKey() });
          setLocation("/extrato");
        },
        onError: (err: any) => {
          const msg = err?.message || err?.error || "Verifique seu saldo ou a chave e tente novamente.";
          toast({ title: "Erro na transferência", description: msg, variant: "destructive" });
        },
      }
    );
  };

  const kycBlocked = kycStatus !== null && kycStatus !== "approved";

  return (
    <div className="space-y-6 max-w-xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Enviar PIX</h1>
        <p className="text-muted-foreground mt-2">Transfira dinheiro instantaneamente.</p>
      </div>

      {kycBlocked && (
        <div className="flex items-start gap-3 p-4 rounded-xl bg-yellow-500/10 border border-yellow-500/20">
          <AlertTriangle className="w-5 h-5 text-yellow-500 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm font-medium text-yellow-700 dark:text-yellow-400">
              {kycStatus === "pending" ? "Verificação em análise" : "Verificação necessária"}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              {kycStatus === "pending"
                ? "Sua documentação está sendo analisada. As transferências serão liberadas após aprovação."
                : "Você precisa verificar sua identidade antes de enviar PIX."}
            </p>
            {kycStatus !== "pending" && (
              <Link href="/kyc">
                <Button size="sm" variant="outline" className="mt-2 border-yellow-500/40 text-yellow-700 dark:text-yellow-400">
                  <ShieldCheck className="w-3.5 h-3.5 mr-1.5" /> Verificar identidade
                </Button>
              </Link>
            )}
          </div>
        </div>
      )}

      <Card>
        <form onSubmit={handleSubmit}>
          <CardHeader>
            <CardTitle>Dados da Transferência</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="pixKey">Chave PIX</Label>
              <Input
                id="pixKey"
                placeholder="CPF, Email, Telefone ou Chave Aleatória"
                value={pixKey}
                onChange={(e) => setPixKey(e.target.value)}
                required
                disabled={kycBlocked}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="amount">Valor (R$)</Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                min="0.01"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
                disabled={kycBlocked}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Descrição (opcional)</Label>
              <Input
                id="description"
                placeholder="Ex: Mensalidade"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                maxLength={50}
                disabled={kycBlocked}
              />
            </div>
          </CardContent>
          <CardFooter>
            <Button type="submit" className="w-full" disabled={sendTransfer.isPending || kycBlocked}>
              {sendTransfer.isPending ? "Enviando..." : kycBlocked ? "PIX bloqueado — KYC pendente" : "Confirmar e Enviar"}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
