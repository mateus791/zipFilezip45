import { useState } from "react";
import { useListPixKeys, getListPixKeysQueryKey, useCreatePixKey, useDeletePixKey } from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { Trash2, KeyRound } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
type PixKeyInputKeyType = "cpf" | "email" | "phone" | "random";

export default function PixKeys() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: keys, isLoading } = useListPixKeys({ query: { queryKey: getListPixKeysQueryKey() } });
  const createKey = useCreatePixKey();
  const deleteKey = useDeletePixKey();
  
  const [keyType, setKeyType] = useState<PixKeyInputKeyType>("random");
  const [keyValue, setKeyValue] = useState("");

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    createKey.mutate(
      { data: { keyType, keyValue } },
      {
        onSuccess: () => {
          toast({ title: "Chave criada", description: "Sua chave PIX foi registrada." });
          setKeyValue("");
          queryClient.invalidateQueries({ queryKey: getListPixKeysQueryKey() });
        },
        onError: () => {
          toast({ title: "Erro", description: "Não foi possível registrar a chave.", variant: "destructive" });
        },
      }
    );
  };

  const handleDelete = (id: number) => {
    deleteKey.mutate(
      { keyId: id },
      {
        onSuccess: () => {
          toast({ title: "Chave excluída", description: "Chave PIX removida." });
          queryClient.invalidateQueries({ queryKey: getListPixKeysQueryKey() });
        },
        onError: () => {
          toast({ title: "Erro", description: "Não foi possível remover a chave.", variant: "destructive" });
        },
      }
    );
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Minhas Chaves PIX</h1>
        <p className="text-muted-foreground mt-2">Gerencie as chaves associadas à sua conta.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="space-y-6">
          <Card>
            <form onSubmit={handleCreate}>
              <CardHeader>
                <CardTitle>Nova Chave</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="keyType">Tipo de Chave</Label>
                  <Select value={keyType} onValueChange={(v) => setKeyType(v as PixKeyInputKeyType)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione o tipo" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="cpf">CPF</SelectItem>
                      <SelectItem value="email">Email</SelectItem>
                      <SelectItem value="phone">Celular</SelectItem>
                      <SelectItem value="random">Chave Aleatória</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="keyValue">Valor da Chave</Label>
                  <Input
                    id="keyValue"
                    placeholder={keyType === "random" ? "Será gerada automaticamente" : "Digite o valor"}
                    value={keyType === "random" ? "" : keyValue}
                    onChange={(e) => setKeyValue(e.target.value)}
                    disabled={keyType === "random"}
                    required={keyType !== "random"}
                  />
                </div>
                <Button type="submit" className="w-full" disabled={createKey.isPending}>
                  {createKey.isPending ? "Cadastrando..." : "Cadastrar Chave"}
                </Button>
              </CardContent>
            </form>
          </Card>
        </div>

        <div className="space-y-4">
          <h2 className="font-semibold text-lg">Chaves Cadastradas</h2>
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2].map((i) => <Skeleton key={i} className="h-16 w-full" />)}
            </div>
          ) : keys?.length ? (
            <div className="space-y-3">
              {keys.map((k) => (
                <Card key={k.id} className="bg-card">
                  <CardContent className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3 overflow-hidden">
                      <div className="p-2 bg-primary/20 text-primary rounded-md shrink-0">
                        <KeyRound className="w-4 h-4" />
                      </div>
                      <div className="overflow-hidden">
                        <div className="text-sm font-medium uppercase">{k.keyType}</div>
                        <div className="text-sm text-muted-foreground truncate">{k.keyValue}</div>
                      </div>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="text-muted-foreground hover:text-destructive shrink-0 ml-2"
                      onClick={() => handleDelete(k.id)}
                      disabled={deleteKey.isPending}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 border border-dashed border-border rounded-xl text-muted-foreground">
              Você ainda não tem chaves cadastradas.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
