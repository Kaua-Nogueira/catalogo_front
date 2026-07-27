import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight, ArrowDownRight, Wallet } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";

import { api } from "@/lib/api";

export const Route = createFileRoute("/admin/financeiro/")({
  component: FinancialDashboard,
});

function FinancialDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['financial-dashboard'],
    queryFn: async () => {
      const res = await api.get('/admin/financial/dashboard');
      return res.data;
    }
  });

  const formatter = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

  if (isLoading) {
    return <div className="text-sm text-muted-foreground">Carregando painel financeiro...</div>;
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-4xl font-extrabold tracking-tight bg-gradient-to-r from-foreground to-foreground/60 bg-clip-text text-transparent">
          Visão Geral Financeira
        </h1>
        <p className="text-muted-foreground font-medium">
          Acompanhe o pulso do seu negócio em tempo real.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Saldo Atual */}
        <div className="relative overflow-hidden rounded-xl border border-white/10 bg-gradient-to-br from-zinc-900 to-black p-6 shadow-xl transition-all hover:-translate-y-1 hover:shadow-2xl dark:from-zinc-900 dark:to-zinc-950">
          <div className="absolute -right-6 -top-6 h-32 w-32 rounded-full bg-white/5 blur-3xl"></div>
          <div className="relative z-10 flex flex-row items-center justify-between pb-4 border-b border-white/10">
            <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider">Saldo Atual</h3>
            <div className="bg-white/10 p-2.5 rounded-full ring-1 ring-white/20 shadow-inner">
              <Wallet className="h-4 w-4 text-zinc-100" />
            </div>
          </div>
          <div className="relative z-10 pt-5">
            <div className="text-4xl font-bold tracking-tight text-white drop-shadow-md">
              {formatter.format(data?.balance || 0)}
            </div>
            <p className="text-xs text-zinc-500 mt-2 font-medium">Líquido disponível em contas</p>
          </div>
        </div>
        
        {/* Receitas */}
        <div className="relative overflow-hidden rounded-xl border border-emerald-500/20 bg-gradient-to-br from-emerald-50 to-white p-6 shadow-xl transition-all hover:-translate-y-1 hover:shadow-emerald-500/10 dark:from-emerald-950/40 dark:to-zinc-950">
          <div className="absolute -right-6 -top-6 h-32 w-32 rounded-full bg-emerald-500/10 blur-3xl"></div>
          <div className="relative z-10 flex flex-row items-center justify-between pb-4 border-b border-emerald-500/10">
            <h3 className="text-sm font-semibold text-emerald-600/80 uppercase tracking-wider dark:text-emerald-500/80">A Receber</h3>
            <div className="bg-emerald-500/10 p-2.5 rounded-full ring-1 ring-emerald-500/20 shadow-inner">
              <ArrowUpRight className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            </div>
          </div>
          <div className="relative z-10 pt-5">
            <div className="text-4xl font-bold tracking-tight text-emerald-600 dark:text-emerald-400 drop-shadow-sm">
              +{formatter.format(data?.pending_receivables || 0)}
            </div>
            <p className="text-xs text-emerald-600/60 mt-2 font-medium dark:text-emerald-500/60">Entradas projetadas</p>
          </div>
        </div>

        {/* Despesas */}
        <div className="relative overflow-hidden rounded-xl border border-rose-500/20 bg-gradient-to-br from-rose-50 to-white p-6 shadow-xl transition-all hover:-translate-y-1 hover:shadow-rose-500/10 dark:from-rose-950/40 dark:to-zinc-950">
          <div className="absolute -right-6 -top-6 h-32 w-32 rounded-full bg-rose-500/10 blur-3xl"></div>
          <div className="relative z-10 flex flex-row items-center justify-between pb-4 border-b border-rose-500/10">
            <h3 className="text-sm font-semibold text-rose-600/80 uppercase tracking-wider dark:text-rose-500/80">A Pagar</h3>
            <div className="bg-rose-500/10 p-2.5 rounded-full ring-1 ring-rose-500/20 shadow-inner">
              <ArrowDownRight className="h-4 w-4 text-rose-600 dark:text-rose-400" />
            </div>
          </div>
          <div className="relative z-10 pt-5">
            <div className="text-4xl font-bold tracking-tight text-rose-600 dark:text-rose-400 drop-shadow-sm">
              -{formatter.format(data?.pending_payables || 0)}
            </div>
            <p className="text-xs text-rose-600/60 mt-2 font-medium dark:text-rose-500/60">Obrigações pendentes</p>
          </div>
        </div>
      </div>
    </div>
  );
}
