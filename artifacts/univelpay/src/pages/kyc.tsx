import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Link, useLocation } from "wouter";
import { Upload, CheckCircle, Clock, XCircle, ShieldCheck, AlertTriangle, FileImage, Camera } from "lucide-react";

type KycStatus = "not_submitted" | "pending" | "approved" | "rejected";

interface KycStatusData {
  kycStatus: KycStatus;
  kycRejectionReason: string | null;
  submittedAt: string | null;
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function ImageUploadField({
  label,
  hint,
  icon: Icon,
  value,
  onChange,
}: {
  label: string;
  hint: string;
  icon: React.ElementType;
  value: string;
  onChange: (v: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      alert("Arquivo muito grande. Máximo 4MB.");
      return;
    }
    const b64 = await fileToBase64(file);
    onChange(b64);
  };

  return (
    <div
      className={`border-2 border-dashed rounded-xl p-4 flex flex-col items-center gap-3 cursor-pointer transition-colors ${
        value ? "border-primary bg-primary/5" : "border-border hover:border-primary/50 hover:bg-muted/30"
      }`}
      onClick={() => inputRef.current?.click()}
    >
      <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
      {value ? (
        <>
          <img src={value} alt={label} className="w-full max-h-40 object-contain rounded-lg" />
          <div className="flex items-center gap-1.5 text-xs text-primary font-medium">
            <CheckCircle className="w-3.5 h-3.5" /> Imagem carregada
          </div>
        </>
      ) : (
        <>
          <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center">
            <Icon className="w-6 h-6 text-muted-foreground" />
          </div>
          <div className="text-center">
            <p className="text-sm font-medium">{label}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{hint}</p>
          </div>
          <div className="flex items-center gap-1 text-xs text-primary">
            <Upload className="w-3.5 h-3.5" /> Selecionar arquivo
          </div>
        </>
      )}
    </div>
  );
}

export default function Kyc() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [statusData, setStatusData] = useState<KycStatusData | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [frontDoc, setFrontDoc] = useState("");
  const [backDoc, setBackDoc] = useState("");
  const [selfie, setSelfie] = useState("");

  const loadStatus = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/kyc/status", { credentials: "include" });
      if (res.ok) {
        const data = await res.json();
        setStatusData(data);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStatus();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!frontDoc || !backDoc || !selfie) {
      toast({ title: "Documentos incompletos", description: "Envie todos os três documentos para continuar.", variant: "destructive" });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/kyc/submit", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ frontDocData: frontDoc, backDocData: backDoc, selfieData: selfie }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast({ title: "Erro ao enviar", description: data.error || "Tente novamente.", variant: "destructive" });
        return;
      }

      toast({ title: "Documentos enviados!", description: "Sua verificação está em análise. Você será notificado quando aprovada." });
      await loadStatus();
    } catch {
      toast({ title: "Erro de conexão", description: "Tente novamente mais tarde.", variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-xl mx-auto space-y-4">
        <div className="h-8 bg-muted rounded animate-pulse" />
        <div className="h-48 bg-muted rounded animate-pulse" />
      </div>
    );
  }

  const status = statusData?.kycStatus ?? "not_submitted";

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Verificação de Identidade</h1>
        <p className="text-muted-foreground mt-2">KYC — Necessário para realizar movimentações financeiras.</p>
      </div>

      {status === "approved" && (
        <Card className="border-green-500/30 bg-green-500/5">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-green-500/10 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6 text-green-500" />
            </div>
            <div>
              <p className="font-semibold text-green-600 dark:text-green-400">Identidade verificada!</p>
              <p className="text-sm text-muted-foreground mt-0.5">Sua conta está liberada para realizar todas as movimentações PIX.</p>
            </div>
          </CardContent>
        </Card>
      )}

      {status === "pending" && (
        <Card className="border-yellow-500/30 bg-yellow-500/5">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-yellow-500/10 flex items-center justify-center shrink-0">
              <Clock className="w-6 h-6 text-yellow-500" />
            </div>
            <div>
              <p className="font-semibold text-yellow-600 dark:text-yellow-400">Em análise</p>
              <p className="text-sm text-muted-foreground mt-0.5">Seus documentos foram recebidos e estão sendo analisados pela equipe.</p>
              {statusData?.submittedAt && (
                <p className="text-xs text-muted-foreground mt-1">
                  Enviado em {new Intl.DateTimeFormat("pt-BR", { dateStyle: "long", timeStyle: "short" }).format(new Date(statusData.submittedAt))}
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {status === "rejected" && (
        <Card className="border-destructive/30 bg-destructive/5">
          <CardContent className="p-6 flex items-start gap-4">
            <div className="w-12 h-12 rounded-full bg-destructive/10 flex items-center justify-center shrink-0">
              <XCircle className="w-6 h-6 text-destructive" />
            </div>
            <div>
              <p className="font-semibold text-destructive">Documentação reprovada</p>
              {statusData?.kycRejectionReason && (
                <p className="text-sm text-muted-foreground mt-0.5">Motivo: {statusData.kycRejectionReason}</p>
              )}
              <p className="text-sm text-muted-foreground mt-1">Por favor reenvie seus documentos corrigindo os problemas indicados.</p>
            </div>
          </CardContent>
        </Card>
      )}

      {(status === "not_submitted" || status === "rejected") && (
        <Card>
          <form onSubmit={handleSubmit}>
            <CardHeader>
              <CardTitle>Enviar Documentos</CardTitle>
              <CardDescription>
                Envie fotos claras e legíveis. Formatos aceitos: JPG, PNG, WEBP (máx. 4MB cada).
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-3 rounded-lg bg-muted/50 flex items-start gap-2 text-sm">
                <AlertTriangle className="w-4 h-4 text-yellow-500 shrink-0 mt-0.5" />
                <span className="text-muted-foreground">Certifique-se de que todos os dados do documento estejam visíveis e sem reflexos.</span>
              </div>

              <ImageUploadField
                label="Frente do documento"
                hint="CNH ou RG — frente"
                icon={FileImage}
                value={frontDoc}
                onChange={setFrontDoc}
              />
              <ImageUploadField
                label="Verso do documento"
                hint="CNH ou RG — verso"
                icon={FileImage}
                value={backDoc}
                onChange={setBackDoc}
              />
              <ImageUploadField
                label="Selfie com documento"
                hint="Foto sua segurando o documento ao lado do rosto"
                icon={Camera}
                value={selfie}
                onChange={setSelfie}
              />
            </CardContent>
            <CardFooter className="flex flex-col gap-3">
              <Button
                type="submit"
                className="w-full"
                disabled={submitting || !frontDoc || !backDoc || !selfie}
              >
                {submitting ? "Enviando..." : "Enviar Documentos para Análise"}
              </Button>
              <Button variant="ghost" size="sm" className="w-full" onClick={() => setLocation("/dashboard")}>
                Voltar ao início
              </Button>
            </CardFooter>
          </form>
        </Card>
      )}

      {status === "approved" && (
        <div className="text-center">
          <Link href="/dashboard">
            <Button>Ir para o início</Button>
          </Link>
        </div>
      )}
    </div>
  );
}
