import { useLocation } from "wouter";

export default function Landing() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">

      {/* Header */}
      <header className="border-b border-border/40 backdrop-blur-sm sticky top-0 z-50 bg-background/80">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <div className="w-4 h-4 rounded-sm bg-background" />
            </div>
            <span className="font-bold text-lg tracking-tight">UNIVELPAY</span>
          </div>
          <nav className="hidden md:flex items-center gap-8 text-sm text-muted-foreground">
            <a href="#features" className="hover:text-foreground transition-colors">Funcionalidades</a>
            <a href="#como-funciona" className="hover:text-foreground transition-colors">Como funciona</a>
            <a href="#seguranca" className="hover:text-foreground transition-colors">Segurança</a>
          </nav>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setLocation("/entrar")}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors px-4 py-2"
            >
              Entrar
            </button>
            <button
              onClick={() => setLocation("/cadastro")}
              className="text-sm bg-primary text-primary-foreground px-4 py-2 rounded-lg font-medium hover:opacity-90 transition-opacity"
            >
              Abrir conta grátis
            </button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 pt-20 pb-28 text-center relative">
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] rounded-full bg-primary/5 blur-[100px]" />
        </div>

        <div className="inline-flex items-center gap-2 border border-primary/30 bg-primary/5 text-primary text-xs font-medium px-4 py-1.5 rounded-full mb-8">
          <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
          Transferências PIX em tempo real
        </div>

        <h1 className="text-5xl md:text-7xl font-bold tracking-tight leading-none mb-6">
          Sua carteira digital<br />
          <span className="text-primary">100% brasileira</span>
        </h1>

        <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
          Envie e receba PIX, acompanhe seu saldo e tenha controle total do seu dinheiro.
          Simples, rápido e seguro.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            onClick={() => setLocation("/cadastro")}
            className="w-full sm:w-auto bg-primary text-primary-foreground px-8 py-4 rounded-xl font-semibold text-base hover:opacity-90 transition-opacity"
          >
            Abrir conta grátis
          </button>
          <button
            onClick={() => setLocation("/entrar")}
            className="w-full sm:w-auto border border-border text-foreground px-8 py-4 rounded-xl font-semibold text-base hover:bg-card transition-colors"
          >
            Já tenho conta — Entrar
          </button>
        </div>

        {/* Mock UI preview */}
        <div className="mt-20 relative max-w-3xl mx-auto">
          <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-2xl">
            {/* Dashboard preview mockup */}
            <div className="bg-card border-b border-border px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 rounded bg-primary/20" />
                <span className="text-sm font-semibold">UNIVELPAY</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-muted" />
              </div>
            </div>
            <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2 bg-muted/30 border border-border rounded-xl p-6">
                <p className="text-xs text-muted-foreground mb-1">Saldo disponível</p>
                <p className="text-4xl font-bold text-primary">R$ 1.470,00</p>
                <div className="flex gap-4 mt-4">
                  <div>
                    <p className="text-xs text-muted-foreground">Recebido</p>
                    <p className="text-sm font-semibold text-green-400">+ R$ 950,00</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Enviado</p>
                    <p className="text-sm font-semibold text-red-400">- R$ 230,00</p>
                  </div>
                </div>
              </div>
              <div className="flex flex-col gap-3">
                <div className="bg-muted/30 border border-border rounded-xl p-4 text-left flex-1 cursor-pointer">
                  <p className="text-xs text-muted-foreground">Gerar PIX</p>
                  <p className="text-sm font-semibold mt-1">Cobrar</p>
                </div>
                <div className="bg-primary/10 border border-primary/30 rounded-xl p-4 text-left flex-1 cursor-pointer">
                  <p className="text-xs text-primary/70">Enviar PIX</p>
                  <p className="text-sm font-semibold mt-1 text-primary">Transferir</p>
                </div>
              </div>
              <div className="md:col-span-3 bg-muted/30 border border-border rounded-xl p-4">
                <p className="text-xs text-muted-foreground mb-3">Transações recentes</p>
                <div className="space-y-2">
                  {[
                    { name: "Maria Silva", val: "+ R$ 250,00", color: "text-green-400", type: "PIX recebido" },
                    { name: "Conta de luz", val: "- R$ 80,00", color: "text-red-400", type: "Débito" },
                    { name: "João Costa", val: "+ R$ 500,00", color: "text-green-400", type: "PIX recebido" },
                  ].map((tx) => (
                    <div key={tx.name} className="flex items-center justify-between py-1.5 border-b border-border/40 last:border-0">
                      <div>
                        <p className="text-sm font-medium">{tx.name}</p>
                        <p className="text-xs text-muted-foreground">{tx.type}</p>
                      </div>
                      <span className={`text-sm font-semibold ${tx.color}`}>{tx.val}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
          <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-background to-transparent pointer-events-none" />
        </div>
      </section>

      {/* Features */}
      <section id="features" className="max-w-6xl mx-auto px-6 py-24">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Tudo que você precisa</h2>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto">Funcionalidades pensadas para o seu dia a dia financeiro.</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            {
              icon: (
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
                </svg>
              ),
              title: "PIX Instantâneo",
              description: "Envie e receba transferências em segundos, a qualquer hora do dia, todos os dias do ano.",
            },
            {
              icon: (
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18.75a60.07 60.07 0 0115.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 013 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 00-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 01-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 003 15h-.75M15 10.5a3 3 0 11-6 0 3 3 0 016 0zm3 0h.008v.008H18V10.5zm-12 0h.008v.008H6V10.5z" />
                </svg>
              ),
              title: "Saldo em tempo real",
              description: "Visualize seu saldo atualizado e acompanhe entradas e saídas no mesmo instante.",
            },
            {
              icon: (
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25zM6.75 12h.008v.008H6.75V12zm0 3h.008v.008H6.75V15zm0 3h.008v.008H6.75V18z" />
                </svg>
              ),
              title: "Extrato completo",
              description: "Histórico detalhado de todas as suas transações, com filtros por tipo e data.",
            },
            {
              icon: (
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 5.25a3 3 0 013 3m3 0a6 6 0 01-7.029 5.912c-.563-.097-1.159.026-1.563.43L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.818c0-.597.237-1.17.659-1.591l6.499-6.499c.404-.404.527-1 .43-1.563A6 6 0 1121.75 8.25z" />
                </svg>
              ),
              title: "Chaves PIX",
              description: "Gerencie suas chaves PIX (CPF, email, telefone ou aleatória) em um só lugar.",
            },
            {
              icon: (
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 013.75 9.375v-4.5zM3.75 14.625c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5a1.125 1.125 0 01-1.125-1.125v-4.5zM13.5 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 0113.5 9.375v-4.5z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 6.75h.75v.75h-.75v-.75zM6.75 16.5h.75v.75h-.75v-.75zM16.5 6.75h.75v.75h-.75v-.75zM13.5 13.5h.75v.75h-.75v-.75zM13.5 19.5h.75v.75h-.75v-.75zM19.5 13.5h.75v.75h-.75v-.75zM19.5 19.5h.75v.75h-.75v-.75zM16.5 16.5h.75v.75h-.75v-.75z" />
                </svg>
              ),
              title: "Cobranças PIX",
              description: "Gere cobranças com código PIX copiável para receber pagamentos de qualquer pessoa.",
            },
            {
              icon: (
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
                </svg>
              ),
              title: "Segurança garantida",
              description: "Senha criptografada, sessões seguras e autenticação protegida em todas as operações.",
            },
          ].map((feat) => (
            <div key={feat.title} className="bg-card border border-border rounded-xl p-6 hover:border-primary/40 transition-colors">
              <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center mb-4">
                {feat.icon}
              </div>
              <h3 className="font-semibold text-base mb-2">{feat.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{feat.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Como funciona */}
      <section id="como-funciona" className="bg-card border-y border-border py-24">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Como funciona</h2>
            <p className="text-muted-foreground text-lg max-w-xl mx-auto">Comece em menos de 2 minutos.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 relative">
            <div className="hidden md:block absolute top-8 left-1/3 right-1/3 h-px bg-gradient-to-r from-border via-primary/40 to-border" />

            {[
              { step: "01", title: "Crie sua conta", desc: "Cadastre-se com nome, email e senha. Simples e rápido, sem burocracia." },
              { step: "02", title: "Cadastre sua chave PIX", desc: "Registre seu email, CPF ou telefone como chave PIX para receber transferências." },
              { step: "03", title: "Envie e receba", desc: "Transfira dinheiro instantaneamente usando a chave PIX de qualquer pessoa." },
            ].map((s) => (
              <div key={s.step} className="text-center relative">
                <div className="w-16 h-16 rounded-full bg-background border-2 border-primary text-primary font-bold text-lg flex items-center justify-center mx-auto mb-6">
                  {s.step}
                </div>
                <h3 className="font-semibold text-lg mb-2">{s.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Segurança */}
      <section id="seguranca" className="max-w-6xl mx-auto px-6 py-24">
        <div className="grid md:grid-cols-2 gap-16 items-center">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold mb-6">Sua segurança<br />é nossa prioridade</h2>
            <p className="text-muted-foreground text-lg leading-relaxed mb-8">
              O UNIVELPAY utiliza as melhores práticas de segurança para proteger seus dados e seu dinheiro em todas as operações.
            </p>
            <div className="space-y-4">
              {[
                "Senhas protegidas com criptografia bcrypt",
                "Sessões seguras com expiração automática",
                "Validação rigorosa em todas as transações",
                "Histórico completo de movimentações",
              ].map((item) => (
                <div key={item} className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded-full bg-primary/10 text-primary flex items-center justify-center flex-shrink-0">
                    <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <span className="text-sm text-muted-foreground">{item}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-card border border-border rounded-2xl p-8">
            <div className="space-y-4">
              {[
                { label: "Criptografia", value: "AES-256 + bcrypt" },
                { label: "Sessões", value: "PostgreSQL + HttpOnly" },
                { label: "Validação", value: "Zod + OpenAPI" },
                { label: "Protocolo", value: "HTTPS / TLS 1.3" },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between py-3 border-b border-border last:border-0">
                  <span className="text-sm text-muted-foreground">{row.label}</span>
                  <span className="text-sm font-mono font-medium text-primary">{row.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA Final */}
      <section className="bg-primary/5 border-t border-primary/20 py-24">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <h2 className="text-3xl md:text-5xl font-bold mb-6">
            Pronto para começar?
          </h2>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto mb-10">
            Crie sua conta grátis e tenha sua carteira digital brasileira funcionando em minutos.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={() => setLocation("/cadastro")}
              className="w-full sm:w-auto bg-primary text-primary-foreground px-10 py-4 rounded-xl font-semibold text-lg hover:opacity-90 transition-opacity"
            >
              Abrir conta grátis
            </button>
            <button
              onClick={() => setLocation("/entrar")}
              className="w-full sm:w-auto border border-border text-foreground px-10 py-4 rounded-xl font-semibold text-lg hover:bg-card transition-colors"
            >
              Entrar na minha conta
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-card py-10">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-primary flex items-center justify-center">
              <div className="w-3 h-3 rounded-sm bg-background" />
            </div>
            <span className="font-bold text-sm">UNIVELPAY</span>
          </div>
          <p className="text-xs text-muted-foreground text-center">
            UNIVELPAY &copy; {new Date().getFullYear()} — Carteira digital brasileira. Plataforma demonstrativa.
          </p>
          <div className="flex gap-6 text-xs text-muted-foreground">
            <a href="#features" className="hover:text-foreground transition-colors">Funcionalidades</a>
            <a href="#como-funciona" className="hover:text-foreground transition-colors">Como funciona</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
