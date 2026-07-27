import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  ShoppingBag,
  MessageCircle,
  QrCode,
  Layers,
  TrendingUp,
  ShieldCheck,
  Zap,
  CheckCircle2,
  ChevronDown,
  ArrowRight,
  Monitor,
  LayoutDashboard,
  DollarSign,
  Building2,
  Users,
  Clock,
  Star,
  Globe,
  Store,
  CreditCard,
  Moon,
  Sun,
  Lock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useTheme } from "@/stores/theme";

export function SaasLandingPage() {
  const { theme, toggle } = useTheme();
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("yearly");
  const [activeDemoTab, setActiveDemoTab] = useState<"catalog" | "admin" | "finance">("catalog");
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const features = [
    {
      icon: MessageCircle,
      title: "Pedidos no WhatsApp",
      description: "Seu cliente escolhe os produtos, gera a sacola e envia o pedido formatado direto no WhatsApp da sua loja.",
      color: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20",
    },
    {
      icon: QrCode,
      title: "PIX Sem Taxa por Venda",
      description: "Receba pagamentos via PIX ou Cartão sem pagar comissões por pedido. O dinheiro vai 100% para sua conta.",
      color: "text-blue-500 bg-blue-500/10 border-blue-500/20",
    },
    {
      icon: Layers,
      title: "Estoque em Tempo Real & PDV",
      description: "Controle de estoque sincronizado automaticamente entre a sua loja física (PDV) e seu catálogo virtual.",
      color: "text-amber-500 bg-amber-500/10 border-amber-500/20",
    },
    {
      icon: TrendingUp,
      title: "Módulo Financeiro DRE",
      description: "Acompanhe contas a pagar e receber, margem de lucro por categoria, extrato consolidado e relatório de vendas.",
      color: "text-emerald-600 bg-emerald-600/10 border-emerald-600/20",
    },
    {
      icon: Globe,
      title: "Domínio Personalizado",
      description: "Sua empresa com endereço profissional (ex: sualoja.com.br) e certificado SSL de segurança grátis.",
      color: "text-cyan-500 bg-cyan-500/10 border-cyan-500/20",
    },
    {
      icon: Zap,
      title: "Carregamento Ultra-rápido",
      description: "Interface otimizada para dispositivos móveis que carrega em menos de 1 segundo, mesmo em redes 3G/4G.",
      color: "text-indigo-500 bg-indigo-500/10 border-indigo-500/20",
    },
  ];

  const plans = [
    {
      name: "Starter",
      badge: "Iniciantes",
      priceMonthly: 49,
      priceYearly: 39,
      description: "Ideal para autônomos e pequenos negócios que querem profissionalizar suas vendas.",
      features: [
        "Até 100 produtos cadastrados",
        "1 Usuário de administração",
        "Catálogo Digital responsivo",
        "Recebimento de Pedidos no WhatsApp",
        "Checkout com QR Code PIX",
        "Suporte por e-mail e canal oficial",
      ],
      popular: false,
      ctaText: "Começar Teste Grátis",
    },
    {
      name: "Pro",
      badge: "Mais Popular 🚀",
      priceMonthly: 99,
      priceYearly: 79,
      description: "Para empresas em crescimento que precisam de catálogo ilimitado, PDV e gestão financeira.",
      features: [
        "Produtos & Categorias Ilimitados",
        "Até 5 Usuários de administração",
        "Módulo Financeiro Completo (DRE/Fluxo)",
        "PDV Frente de Caixa Integrado",
        "Relatórios avançados de vendas e lucro",
        "Integração PIX automático",
        "Suporte prioritário via WhatsApp",
      ],
      popular: true,
      ctaText: "Testar Grátis por 14 Dias",
    },
    {
      name: "Enterprise",
      badge: "Múltiplas Lojas",
      priceMonthly: 199,
      priceYearly: 159,
      description: "Solução completa para distribuidoras, redes e empresas de grande volume.",
      features: [
        "Tudo do Plano Pro sem limites",
        "Múltiplas Filiais / Pontos de Venda",
        "Domínio Próprio Dedicado (sualoja.com.br)",
        "API Aberta para ERPs e Sistemas externos",
        "Gestor de Conta e Onboarding exclusivo",
        "Backup em tempo real e SLA 99.9%",
      ],
      popular: false,
      ctaText: "Falar com Consultor",
    },
  ];

  const testimonials = [
    {
      name: "Carla Mendes",
      role: "Fundadora da Studio Chic Moda",
      image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80",
      content:
        "O catálogo online transformou nosso atendimento no WhatsApp! Nossos clientes já chegam com a sacola montada e o pagamento via PIX feito. Triplicamos as vendas no primeiro mês.",
      metrics: "+185% em vendas",
    },
    {
      name: "Rodrigo Fonseca",
      role: "Gerente na EletroTech SP",
      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80",
      content:
        "Usamos o módulo de PDV junto com o controle de finanças. É incrível não ter que pagar mensalidades abusivas e taxas por cada produto vendido. O sistema é extremamente rápido.",
      metrics: "Economia de R$ 1.400/mês em taxas",
    },
    {
      name: "Mariana Alencar",
      role: "Proprietária da Casa & Conforto",
      image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=150&q=80",
      content:
        "Em menos de 10 minutos minha empresa já estava com o catálogo online funcionando e com fotos dos produtos. O suporte deles é atencioso e a plataforma é super intuitiva.",
      metrics: "Loja criada em 8 minutos",
    },
  ];

  const faqs = [
    {
      question: "Como funciona o período de teste grátis?",
      answer:
        "Você tem 14 dias para testar todas as funcionalidades do plano Pro sem precisar cadastrar cartão de crédito. Se decidir não continuar, nenhum valor será cobrado.",
    },
    {
      question: "Preciso pagar comissão ou taxa por cada venda realizada?",
      answer:
        "Não! Diferente de outros marketplaces ou plataformas de e-commerce, nós cobramos apenas a mensalidade fixa do seu plano. 100% do valor da sua venda fica com a sua empresa.",
    },
    {
      question: "Posso usar meu próprio domínio (ex: minhaempresa.com.br)?",
      answer:
        "Sim! Nos planos Pro e Enterprise você pode apontar o seu domínio próprio de forma simples com certificado SSL de segurança gratuito fornecido pela plataforma.",
    },
    {
      question: "O sistema funciona em celular e computador?",
      answer:
        "Sim! O painel admin, o PDV e o catálogo do cliente são totalmente responsivos e funcionam perfeitamente em iPhones, celulares Android, tablets, notebooks e computadores de mesa.",
    },
    {
      question: "Há contrato de fidelidade ou taxa de cancelamento?",
      answer:
        "Nenhum contrato de fidelidade! Você pode cancelar sua assinatura mensal ou alterar de plano a qualquer momento diretamente no seu painel, com apenas um clique.",
    },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary selection:text-primary-foreground">
      {/* SaaS Navigation Header */}
      <header className="glass sticky top-0 z-50 border-b border-border/60 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/landing" className="flex items-center gap-2.5">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 text-white shadow-md shadow-emerald-500/20">
              <Store className="h-5 w-5" />
            </div>
            <div className="flex flex-col">
              <span className="text-base font-bold tracking-tight text-foreground flex items-center gap-1.5">
                CatalogFlow <Badge variant="secondary" className="text-[10px] px-1.5 py-0 bg-emerald-500/10 text-emerald-600 font-semibold border-emerald-500/20">SaaS</Badge>
              </span>
              <span className="text-[10px] text-muted-foreground font-medium">Plataforma para Empresas</span>
            </div>
          </Link>

          <nav className="hidden items-center gap-6 md:flex">
            <a href="#recursos" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
              Recursos
            </a>
            <a href="#demonstracao" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
              Demonstração
            </a>
            <a href="#planos" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
              Planos & Preços
            </a>
            <a href="#depoimentos" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
              Depoimentos
            </a>
            <a href="#faq" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
              Dúvidas
            </a>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="rounded-xl"
              onClick={toggle}
              aria-label="Alternar tema"
            >
              {theme === "dark" ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-slate-700" />}
            </Button>

            <Button asChild variant="outline" size="sm" className="hidden sm:inline-flex rounded-xl border-border/70">
              <Link to="/">
                <Store className="mr-1.5 h-4 w-4 text-emerald-500" /> Ver Loja Exemplo
              </Link>
            </Button>

            <Button asChild variant="ghost" size="sm" className="rounded-xl">
              <Link to="/login">Entrar</Link>
            </Button>

            <Button asChild size="sm" className="rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md shadow-emerald-600/20 hover:from-emerald-500 hover:to-teal-500">
              <Link to="/admin">
                Criar Minha Conta <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-28">
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-[radial-gradient(1200px_600px_at_50%_-10%,color-mix(in_oklab,var(--primary)_15%,transparent),transparent)]"
        />
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400 shadow-sm"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Plataforma SaaS Multi-tenant #1 em Vendas Online & Finanças</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="mt-6 text-4xl font-extrabold tracking-tight text-foreground sm:text-6xl md:text-7xl leading-[1.1]"
          >
            Crie o Catálogo Digital da sua empresa e{" "}
            <span className="bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 bg-clip-text text-transparent">
              venda sem comissões.
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mx-auto mt-6 max-w-3xl text-lg sm:text-xl text-muted-foreground leading-relaxed"
          >
            O sistema completo para pequenas e médias empresas: catálogo responsivo de produtos, pedidos instantâneos via WhatsApp, pagamento via PIX, frente de caixa (PDV) e controle financeiro completo.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-10 flex flex-wrap justify-center gap-4"
          >
            <Button asChild size="lg" className="h-13 rounded-2xl px-8 text-base font-semibold bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg shadow-emerald-600/25 hover:from-emerald-500 hover:to-teal-500">
              <Link to="/admin">
                Criar Minha Empresa Grátis <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="h-13 rounded-2xl px-8 text-base font-medium border-border/80 bg-card hover:bg-accent">
              <a href="#demonstracao">
                <Monitor className="mr-2 h-5 w-5 text-muted-foreground" /> Ver Demonstração Vivo
              </a>
            </Button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="mt-10 flex items-center justify-center gap-6 text-xs sm:text-sm text-muted-foreground"
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              <span>14 dias grátis</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              <span>Sem cartão de crédito</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              <span>Zero taxas por venda</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Live Interactive Demo Section */}
      <section id="demonstracao" className="py-16 bg-muted/40 border-y border-border/60">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <Badge variant="outline" className="mb-3 border-emerald-500/30 text-emerald-600 dark:text-emerald-400">
              Demonstração do Sistema
            </Badge>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Um ecossistema completo para a operação da sua loja
            </h2>
            <p className="mt-4 text-muted-foreground">
              Alterne entre as visões abaixo para ver como o seu cliente navega e como sua equipe gerencia o negócio.
            </p>

            {/* Tabs Selector */}
            <div className="mt-8 inline-flex rounded-2xl border border-border/70 bg-card p-1.5 shadow-sm">
              <button
                onClick={() => setActiveDemoTab("catalog")}
                className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-all ${
                  activeDemoTab === "catalog"
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Store className="h-4 w-4" /> 1. Catálogo da Loja
              </button>
              <button
                onClick={() => setActiveDemoTab("admin")}
                className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-all ${
                  activeDemoTab === "admin"
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <LayoutDashboard className="h-4 w-4" /> 2. Painel Admin & Pedidos
              </button>
              <button
                onClick={() => setActiveDemoTab("finance")}
                className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-all ${
                  activeDemoTab === "finance"
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <DollarSign className="h-4 w-4" /> 3. Módulo Financeiro
              </button>
            </div>
          </div>

          {/* Interactive Screen Container */}
          <div className="mt-10 overflow-hidden rounded-3xl border border-border/80 bg-card shadow-2xl">
            {/* Window Topbar Header */}
            <div className="flex items-center justify-between border-b border-border/60 bg-muted/60 px-6 py-3">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-rose-500/80 inline-block" />
                <span className="h-3 w-3 rounded-full bg-amber-500/80 inline-block" />
                <span className="h-3 w-3 rounded-full bg-emerald-500/80 inline-block" />
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-border/60 bg-background/80 px-4 py-1 text-xs text-muted-foreground">
                <Lock className="h-3 w-3 text-emerald-500" />
                {activeDemoTab === "catalog" && "https://sualoja.catalogflow.com.br"}
                {activeDemoTab === "admin" && "https://app.catalogflow.com.br/admin/pedidos"}
                {activeDemoTab === "finance" && "https://app.catalogflow.com.br/admin/financeiro"}
              </div>
              <Badge variant="secondary" className="text-[11px] bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                Visualização ao Vivo
              </Badge>
            </div>

            {/* Tab Content Display */}
            <div className="p-6 md:p-8 min-h-[420px] flex items-center justify-center">
              <AnimatePresence mode="wait">
                {activeDemoTab === "catalog" && (
                  <motion.div
                    key="catalog"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.3 }}
                    className="w-full space-y-6"
                  >
                    <div className="flex flex-col md:flex-row items-center justify-between gap-4 p-6 rounded-2xl bg-gradient-to-r from-emerald-950/20 via-background to-background border border-emerald-500/20">
                      <div>
                        <span className="text-xs font-bold text-emerald-500 tracking-wider uppercase">Visão do Seu Cliente</span>
                        <h3 className="text-xl font-bold mt-1">Catálogo Digital com Compra Via WhatsApp</h3>
                        <p className="text-sm text-muted-foreground mt-1 max-w-xl">
                          Design responsivo moderno com navegação limpa, categorias instantâneas, sacola de compras e fechamento em 1-clique.
                        </p>
                      </div>
                      <Button asChild size="sm" className="rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white">
                        <Link to="/">Testar Loja Demonstrativa</Link>
                      </Button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                      {[
                        { title: "Smartphone Pro Max 256GB", price: "R$ 4.899,00", category: "Eletrônicos", badge: "Mais Vendido" },
                        { title: "Fone Wireless Noise Cancelling", price: "R$ 699,00", category: "Acessórios", badge: "Frete Grátis" },
                        { title: "Smartwatch Sport GPS Edition", price: "R$ 1.299,00", category: "Wearables", badge: "Lançamento" },
                      ].map((item, idx) => (
                        <div key={idx} className="rounded-2xl border border-border/70 bg-card p-4 space-y-3 shadow-sm hover:border-emerald-500/40 transition-colors">
                          <div className="h-36 rounded-xl bg-muted/60 flex items-center justify-center relative overflow-hidden">
                            <Store className="h-10 w-10 text-muted-foreground/40" />
                            <Badge className="absolute top-2 right-2 text-[10px] bg-emerald-500/20 text-emerald-600 border-emerald-500/30">
                              {item.badge}
                            </Badge>
                          </div>
                          <div className="space-y-1">
                            <span className="text-[11px] font-medium text-muted-foreground uppercase">{item.category}</span>
                            <h4 className="text-sm font-semibold">{item.title}</h4>
                            <p className="text-base font-bold text-emerald-500">{item.price}</p>
                          </div>
                          <Button size="sm" className="w-full rounded-xl bg-emerald-600/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-600 hover:text-white border border-emerald-500/20">
                            Adicionar à Sacola
                          </Button>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}

                {activeDemoTab === "admin" && (
                  <motion.div
                    key="admin"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.3 }}
                    className="w-full space-y-6"
                  >
                    <div className="flex flex-col md:flex-row items-center justify-between gap-4 p-6 rounded-2xl bg-gradient-to-r from-blue-950/20 via-background to-background border border-blue-500/20">
                      <div>
                        <span className="text-xs font-bold text-blue-500 tracking-wider uppercase">Painel de Gestão da Empresa</span>
                        <h3 className="text-xl font-bold mt-1">Gestão de Pedidos em Tempo Real</h3>
                        <p className="text-sm text-muted-foreground mt-1 max-w-xl">
                          Acompanhe a entrada de pedidos, altere status de entrega, cadastre novos produtos e controle o estoque das suas lojas.
                        </p>
                      </div>
                      <Button asChild size="sm" className="rounded-xl bg-blue-600 hover:bg-blue-500 text-white">
                        <Link to="/admin">Acessar Admin Demo</Link>
                      </Button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div className="rounded-2xl border border-border/70 bg-card p-4 space-y-1">
                        <span className="text-xs text-muted-foreground">Vendas Hoje</span>
                        <p className="text-2xl font-bold text-emerald-500">R$ 3.840,00</p>
                        <span className="text-[11px] text-emerald-600 font-semibold">+24% vs ontem</span>
                      </div>
                      <div className="rounded-2xl border border-border/70 bg-card p-4 space-y-1">
                        <span className="text-xs text-muted-foreground">Pedidos Pendentes</span>
                        <p className="text-2xl font-bold text-amber-500">8 pedidos</p>
                        <span className="text-[11px] text-muted-foreground">Aguardando envio</span>
                      </div>
                      <div className="rounded-2xl border border-border/70 bg-card p-4 space-y-1">
                        <span className="text-xs text-muted-foreground">Ticket Médio</span>
                        <p className="text-2xl font-bold text-blue-500">R$ 240,00</p>
                        <span className="text-[11px] text-blue-600 font-semibold">+12% este mês</span>
                      </div>
                      <div className="rounded-2xl border border-border/70 bg-card p-4 space-y-1">
                        <span className="text-xs text-muted-foreground">Clientes Ativos</span>
                        <p className="text-2xl font-bold text-cyan-500">342</p>
                        <span className="text-[11px] text-cyan-600 font-semibold">Bases fidelizadas</span>
                      </div>
                    </div>
                  </motion.div>
                )}

                {activeDemoTab === "finance" && (
                  <motion.div
                    key="finance"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.3 }}
                    className="w-full space-y-6"
                  >
                    <div className="flex flex-col md:flex-row items-center justify-between gap-4 p-6 rounded-2xl bg-gradient-to-r from-emerald-950/20 via-background to-background border border-emerald-500/20">
                      <div>
                        <span className="text-xs font-bold text-emerald-500 tracking-wider uppercase">Controle Financeiro Integrado</span>
                        <h3 className="text-xl font-bold mt-1">DRE, Contas a Pagar & Fluxo de Caixa</h3>
                        <p className="text-sm text-muted-foreground mt-1 max-w-xl">
                          Saiba exatamente o lucro líquido da sua empresa. Categorização de receitas, despesas operacionais e extrato completo.
                        </p>
                      </div>
                      <Button asChild size="sm" className="rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white">
                        <Link to="/admin">Ver Módulo Financeiro</Link>
                      </Button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-5 space-y-2">
                        <span className="text-xs font-bold uppercase text-emerald-600 dark:text-emerald-400">Total Receitas (Mês)</span>
                        <p className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">R$ 48.290,00</p>
                        <p className="text-xs text-muted-foreground">Vendas Catálogo + Vendas PDV</p>
                      </div>
                      <div className="rounded-2xl border border-rose-500/30 bg-rose-500/5 p-5 space-y-2">
                        <span className="text-xs font-bold uppercase text-rose-600 dark:text-rose-400">Total Despesas (Mês)</span>
                        <p className="text-3xl font-extrabold text-rose-600 dark:text-rose-400">R$ 16.450,00</p>
                        <p className="text-xs text-muted-foreground">Fornecedores, Aluguel e Pró-labore</p>
                      </div>
                      <div className="rounded-2xl border border-blue-500/30 bg-blue-500/5 p-5 space-y-2">
                        <span className="text-xs font-bold uppercase text-blue-600 dark:text-blue-400">Lucro Líquido Operacional</span>
                        <p className="text-3xl font-extrabold text-blue-600 dark:text-blue-400">R$ 31.840,00</p>
                        <p className="text-xs text-muted-foreground">Margem de Lucro: 65.9%</p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid Section */}
      <section id="recursos" className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <Badge variant="outline" className="mb-3 border-emerald-500/30 text-emerald-600 dark:text-emerald-400">
              Recursos e Funcionalidades
            </Badge>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Tudo o que sua empresa precisa para vender mais
            </h2>
            <p className="mt-4 text-muted-foreground">
              Projetado para eliminar burocracias e acelerar suas conversões sem depender de taxas abusivas de terceiros.
            </p>
          </div>

          <div className="mt-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((f, i) => {
              const Icon = f.icon;
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: i * 0.08 }}
                  className="rounded-3xl border border-border/70 bg-card p-6 shadow-sm hover:border-emerald-500/40 hover:shadow-md transition-all group"
                >
                  <div className={`grid h-12 w-12 place-items-center rounded-2xl border ${f.color} transition-transform group-hover:scale-110`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-5 text-xl font-bold tracking-tight">{f.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{f.description}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="planos" className="py-20 bg-muted/30 border-t border-border/60">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <Badge variant="outline" className="mb-3 border-emerald-500/30 text-emerald-600 dark:text-emerald-400">
              Planos & Mensalidades
            </Badge>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Escolha o plano ideal para a sua empresa
            </h2>
            <p className="mt-4 text-muted-foreground">
              Sem contratos de fidelidade. Teste 14 dias grátis em qualquer plano e cancele quando quiser.
            </p>

            {/* Monthly / Yearly Toggle */}
            <div className="mt-8 inline-flex items-center gap-3 rounded-full border border-border/70 bg-card p-1.5 shadow-sm">
              <button
                onClick={() => setBillingCycle("monthly")}
                className={`rounded-full px-5 py-2 text-xs font-semibold transition-all ${
                  billingCycle === "monthly"
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Cobrança Mensal
              </button>
              <button
                onClick={() => setBillingCycle("yearly")}
                className={`flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold transition-all ${
                  billingCycle === "yearly"
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <span>Cobrança Anual</span>
                <Badge className="bg-emerald-500 text-white text-[10px] px-1.5 py-0 border-none font-bold">20% OFF</Badge>
              </button>
            </div>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
            {plans.map((plan, idx) => {
              const price = billingCycle === "yearly" ? plan.priceYearly : plan.priceMonthly;
              return (
                <div
                  key={idx}
                  className={`relative flex flex-col justify-between rounded-3xl border p-8 shadow-sm transition-all ${
                    plan.popular
                      ? "border-emerald-500 bg-gradient-to-b from-emerald-500/5 via-card to-card shadow-xl ring-2 ring-emerald-500/50"
                      : "border-border/70 bg-card hover:border-border"
                  }`}
                >
                  {plan.popular && (
                    <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-emerald-600 to-teal-600 px-4 py-1 text-xs font-bold text-white shadow-md">
                      {plan.badge}
                    </div>
                  )}

                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="text-2xl font-bold">{plan.name}</h3>
                      {!plan.popular && (
                        <Badge variant="secondary" className="text-xs font-medium">
                          {plan.badge}
                        </Badge>
                      )}
                    </div>

                    <p className="mt-3 text-xs text-muted-foreground min-h-[36px]">{plan.description}</p>

                    <div className="mt-6 flex items-baseline gap-1">
                      <span className="text-4xl font-extrabold">R$ {price}</span>
                      <span className="text-sm text-muted-foreground">/mês</span>
                    </div>
                    {billingCycle === "yearly" && (
                      <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                        Faturado anualmente (R$ {price * 12}/ano)
                      </span>
                    )}

                    <div className="mt-8 space-y-3 border-t border-border/60 pt-6">
                      <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">O que está incluído:</p>
                      {plan.features.map((feat, fIdx) => (
                        <div key={fIdx} className="flex items-start gap-2 text-xs">
                          <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                          <span className="text-foreground/90">{feat}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-8 pt-4">
                    <Button
                      asChild
                      size="lg"
                      className={`w-full rounded-2xl font-semibold ${
                        plan.popular
                          ? "bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md shadow-emerald-600/20 hover:from-emerald-500 hover:to-teal-500"
                          : "variant-outline border-border/80"
                      }`}
                    >
                      <Link to="/admin">{plan.ctaText}</Link>
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="depoimentos" className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <Badge variant="outline" className="mb-3 border-emerald-500/30 text-emerald-600 dark:text-emerald-400">
              Casos de Sucesso
            </Badge>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Aprovado por mais de 500 donos de empresas
            </h2>
            <p className="mt-4 text-muted-foreground">
              Veja como nossos clientes estão economizando tempo e escalando o faturamento mensal.
            </p>
          </div>

          <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((t, idx) => (
              <div key={idx} className="rounded-3xl border border-border/70 bg-card p-6 shadow-sm space-y-4 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center gap-1 text-amber-400">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-amber-400" />
                    ))}
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed italic">"{t.content}"</p>
                </div>

                <div className="flex items-center justify-between border-t border-border/60 pt-4">
                  <div className="flex items-center gap-3">
                    <img src={t.image} alt={t.name} className="h-10 w-10 rounded-full object-cover border border-border" />
                    <div>
                      <h4 className="text-xs font-bold">{t.name}</h4>
                      <p className="text-[11px] text-muted-foreground">{t.role}</p>
                    </div>
                  </div>
                  <Badge variant="secondary" className="text-[10px] bg-emerald-500/10 text-emerald-600 font-bold border-emerald-500/20">
                    {t.metrics}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-20 bg-muted/30 border-t border-border/60">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <Badge variant="outline" className="mb-3 border-emerald-500/30 text-emerald-600 dark:text-emerald-400">
              Perguntas Frequentes
            </Badge>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Tire suas dúvidas antes de começar</h2>
          </div>

          <div className="mt-12 space-y-4">
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={idx} className="rounded-2xl border border-border/70 bg-card overflow-hidden transition-colors">
                  <button
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between p-5 text-left text-base font-semibold"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown className={`h-5 w-5 text-muted-foreground transition-transform duration-200 ${isOpen ? "rotate-180 text-emerald-500" : ""}`} />
                  </button>
                  <AnimatePresence>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <div className="border-t border-border/60 p-5 text-sm text-muted-foreground leading-relaxed bg-muted/20">
                          {faq.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Final Call to Action Banner */}
      <section className="py-20 relative overflow-hidden bg-gradient-to-br from-emerald-950 via-teal-950 to-slate-950 text-white">
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8 relative z-10 space-y-6">
          <Badge className="bg-emerald-500/20 text-emerald-300 border-emerald-500/40 text-xs px-3 py-1 font-semibold">
            🚀 Comece Hoje Mesmo
          </Badge>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
            Pronto para colocar sua empresa no topo das vendas digitais?
          </h2>
          <p className="mx-auto max-w-2xl text-base sm:text-lg text-emerald-100/80">
            Crie sua conta em 2 minutos e comece seu teste grátis de 14 dias sem precisar cadastrar cartão de crédito.
          </p>
          <div className="pt-4 flex flex-wrap justify-center gap-4">
            <Button asChild size="lg" className="h-13 rounded-2xl px-8 text-base font-bold bg-emerald-500 text-slate-950 hover:bg-emerald-400 shadow-xl shadow-emerald-500/30">
              <Link to="/admin">
                Criar Minha Empresa Agora <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/60 bg-card py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2.5">
              <div className="grid h-8 w-8 place-items-center rounded-lg bg-emerald-500 text-white font-bold">
                <Store className="h-4 w-4" />
              </div>
              <span className="font-bold tracking-tight">CatalogFlow SaaS</span>
            </div>
            <p className="text-xs text-muted-foreground">
              © {new Date().getFullYear()} CatalogFlow SaaS Multi-tenant. Todos os direitos reservados.
            </p>
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <a href="#" className="hover:text-foreground">Termos de Uso</a>
              <a href="#" className="hover:text-foreground">Privacidade</a>
              <a href="#" className="hover:text-foreground">Contato</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
