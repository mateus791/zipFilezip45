import { useState } from "react";
import { useListTransactions, getListTransactionsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowDownLeft, ArrowUpRight, SearchX } from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/format";
import { Skeleton } from "@/components/ui/skeleton";
type ListTransactionsType = "credit" | "debit";

export default function Extrato() {
  const [filter, setFilter] = useState<"all" | ListTransactionsType>("all");
  const [page, setPage] = useState(1);
  const limit = 20;
  
  const offset = (page - 1) * limit;

  const { data, isLoading } = useListTransactions(
    { limit, offset, type: filter === "all" ? undefined : filter },
    { query: { queryKey: getListTransactionsQueryKey({ limit, offset, type: filter === "all" ? undefined : filter }) } }
  );

  const transactions = data?.transactions || [];
  const total = data?.total || 0;
  const totalPages = Math.ceil(total / limit);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4 justify-between sm:items-end">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Extrato</h1>
          <p className="text-muted-foreground mt-2">Histórico completo de suas movimentações.</p>
        </div>
        <div className="w-full sm:w-48">
          <Select 
            value={filter} 
            onValueChange={(v) => { setFilter(v as any); setPage(1); }}
          >
            <SelectTrigger>
              <SelectValue placeholder="Filtrar por" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas</SelectItem>
              <SelectItem value="credit">Apenas Entradas</SelectItem>
              <SelectItem value="debit">Apenas Saídas</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6 space-y-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : transactions.length > 0 ? (
            <div className="divide-y divide-border">
              {transactions.map((tx) => (
                <div key={tx.id} className="p-4 sm:p-6 flex justify-between items-center hover:bg-muted/30 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className={`p-3 rounded-xl ${tx.type === 'credit' ? 'bg-emerald-500/20 text-emerald-500' : 'bg-destructive/20 text-destructive'}`}>
                      {tx.type === 'credit' ? <ArrowDownLeft className="w-5 h-5" /> : <ArrowUpRight className="w-5 h-5" />}
                    </div>
                    <div>
                      <div className="font-medium text-foreground text-lg">{tx.description || 'Transferência'}</div>
                      <div className="flex gap-2 text-sm text-muted-foreground mt-1">
                        <span>{formatDate(tx.createdAt)}</span>
                        {(tx.counterpartyName || tx.counterpartyKey) && (
                          <>
                            <span>•</span>
                            <span>{tx.counterpartyName || tx.counterpartyKey}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`font-bold text-lg ${tx.type === 'credit' ? 'text-emerald-500' : 'text-foreground'}`}>
                      {tx.type === 'credit' ? '+' : '-'}{tx.formattedAmount || formatCurrency(tx.amount)}
                    </div>
                    <div className="text-xs text-muted-foreground uppercase">{tx.status}</div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-12 text-center text-muted-foreground flex flex-col items-center">
              <SearchX className="w-12 h-12 mb-4 opacity-50" />
              <p>Nenhuma movimentação encontrada.</p>
            </div>
          )}
        </CardContent>
      </Card>

      {totalPages > 1 && (
        <div className="flex justify-center gap-2">
          <Button 
            variant="outline" 
            disabled={page === 1}
            onClick={() => setPage(p => p - 1)}
          >
            Anterior
          </Button>
          <span className="flex items-center px-4 text-sm text-muted-foreground">
            Página {page} de {totalPages}
          </span>
          <Button 
            variant="outline" 
            disabled={page >= totalPages}
            onClick={() => setPage(p => p + 1)}
          >
            Próxima
          </Button>
        </div>
      )}
    </div>
  );
}
