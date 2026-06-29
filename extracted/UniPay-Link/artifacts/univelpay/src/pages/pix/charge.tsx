import { useState } from "react";
import { useGeneratePixCharge, getGetAccountSummaryQueryKey, getGetBalanceQueryKey, getListTransactionsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Copy, QrCode } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

export default function PixCharge() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const generateCharge = useGeneratePixCharge();
  
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [chargeResult, setChargeResult] = useState<{ pixCode: string; qrCodeText: string } | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseFloat(amount.replace(',', '.'));
    if (isNaN(numAmount) || numAmount <= 0) {
      toast({
        title: "Valor inválido",
        description: "Digite um valor maior que zero.",
        variant: "destructive",
      });
      return;
    }

    generateCharge.mutate(
      { data: { amount: numAmount, description: description || null } },
      {
        onSuccess: (data) => {
          setChargeResult({ pixCode: data.pixCode, qrCodeText: data.qrCodeText });
          toast({
            title: "Cobrança gerada",
            description: "O código PIX foi gerado com sucesso.",
          });
          queryClient.invalidateQueries({ queryKey: getGetAccountSummaryQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetBalanceQueryKey() });
          queryClient.invalidateQueries({ queryKey: getListTransactionsQueryKey() });
        },
        onError: () => {
          toast({
            title: "Erro",
            description: "Não foi possível gerar a cobrança.",
            variant: "destructive",
          });
        },
      }
    );
  };

  const handleCopy = () => {
    if (chargeResult) {
      navigator.clipboard.writeText(chargeResult.pixCode);
      toast({
        title: "Copiado",
        description: "Código PIX copiado para a área de transferência.",
      });
    }
  };

  const resetForm = () => {
    setAmount("");
    setDescription("");
    setChargeResult(null);
  };

  return (
    <div className="space-y-6 max-w-xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Cobrar PIX</h1>
        <p className="text-muted-foreground mt-2">Gere um código PIX para receber pagamentos.</p>
      </div>

      <Card>
        {!chargeResult ? (
          <form onSubmit={handleSubmit}>
            <CardHeader>
              <CardTitle>Nova Cobrança</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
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
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Descrição (opcional)</Label>
                <Input
                  id="description"
                  placeholder="Ex: Pagamento do jantar"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  maxLength={50}
                />
              </div>
            </CardContent>
            <CardFooter>
              <Button type="submit" className="w-full" disabled={generateCharge.isPending}>
                {generateCharge.isPending ? "Gerando..." : "Gerar QR Code"}
              </Button>
            </CardFooter>
          </form>
        ) : (
          <>
            <CardHeader className="text-center pb-0">
              <div className="mx-auto w-16 h-16 bg-primary/20 text-primary rounded-full flex items-center justify-center mb-4">
                <QrCode className="w-8 h-8" />
              </div>
              <CardTitle>Cobrança Gerada</CardTitle>
              <CardDescription>
                Mostre o QR Code ou compartilhe o código PIX Copia e Cola.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 pt-6 text-center">
              <div className="bg-white p-4 rounded-xl inline-block mx-auto border border-border">
                {/* Fake QR Code visualization, since we only have text */}
                <div className="w-48 h-48 bg-gray-200 border border-gray-300 flex items-center justify-center text-xs text-gray-500 overflow-hidden break-all p-2 text-center relative">
                  <div className="absolute inset-0 bg-black/5 flex items-center justify-center">QR CODE</div>
                </div>
              </div>

              <div className="space-y-2 text-left">
                <Label>PIX Copia e Cola</Label>
                <div className="flex gap-2">
                  <Input readOnly value={chargeResult.pixCode} className="font-mono text-xs bg-muted" />
                  <Button variant="secondary" size="icon" onClick={handleCopy}>
                    <Copy className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
            <CardFooter>
              <Button variant="outline" className="w-full" onClick={resetForm}>
                Nova Cobrança
              </Button>
            </CardFooter>
          </>
        )}
      </Card>
    </div>
  );
}
