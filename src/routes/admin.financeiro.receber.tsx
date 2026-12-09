import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { ArrowUpRight, Check } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { TransactionModal } from "@/components/admin/financial/transaction-modal";

export const Route = createFileRoute("/admin/financeiro/receber")({
  component: ContasReceber,
});

function ContasReceber() {
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ['financial-receivable'],
    queryFn: async () => {
      const res = await api.get('/admin/financial/transactions?type=IN&status=PENDING');
      return res.data;
    }
  });

  const payMutation = useMutation({
    mutationFn: (id: string) => api.patch(`/admin/financial/transactions/${id}/status`, { status: 'PAID' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['financial-receivable'] });
    }
  });

  const formatter = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  const receivables = data?.data || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Contas a Receber</h1>
          <TransactionModal type="IN" triggerText="Nova Receita" />
        </div>
        <p className="text-muted-foreground font-medium">
          Receitas previstas e pagamentos de clientes.
        </p>
      </div>

      <div className="rounded-xl border border-border/50 bg-background/50 backdrop-blur-xl overflow-hidden shadow-2xl shadow-foreground/5">
        <div className="p-1">
          <Table>
            <TableHeader className="bg-muted/50 rounded-t-lg">
              <TableRow className="border-none hover:bg-transparent">
                <TableHead className="font-semibold text-muted-foreground rounded-tl-lg">Descrição</TableHead>
                <TableHead className="font-semibold text-muted-foreground">Vencimento</TableHead>
                <TableHead className="font-semibold text-muted-foreground">Valor</TableHead>
                <TableHead className="w-[120px] text-right font-semibold text-muted-foreground rounded-tr-lg">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading && <TableRow><TableCell colSpan={4} className="text-center py-16 text-muted-foreground font-medium">Carregando dados brilhantes...</TableCell></TableRow>}
              {!isLoading && receivables.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="text-center text-muted-foreground py-16 font-medium">
                    Nenhuma conta a receber pendente.
                  </TableCell>
                </TableRow>
              )}
              {receivables.map((tx: any) => (
                <TableRow key={tx.id} className="group border-b border-border/30 hover:bg-muted/30 transition-all cursor-default">
                  <TableCell className="py-4">
                    <div className="flex items-center gap-4">
                      <div className="p-2 rounded-full bg-emerald-500/10 ring-1 ring-emerald-500/20 text-emerald-600 shadow-inner transition-transform group-hover:scale-110">
                        <ArrowUpRight className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="font-bold text-foreground text-base tracking-tight">{tx.description}</div>
                        <div className="text-xs text-muted-foreground font-medium mt-0.5">
                          {tx.category?.name || 'Sem categoria'}
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <span className="font-medium text-foreground/80">
                        {format(new Date(tx.due_date), "dd/MM/yyyy", { locale: ptBR })}
                      </span>
                      <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                        <span className="relative flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                        </span>
                        <span className="text-[10px] uppercase font-bold tracking-wider text-emerald-600 dark:text-emerald-400">Aguardando</span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-emerald-600 dark:text-emerald-400 font-bold text-lg tracking-tight">
                    {formatter.format(tx.amount)}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="h-8 rounded-xl bg-white dark:bg-black font-semibold shadow-sm transition-all text-emerald-600 border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-300 dark:text-emerald-400 dark:border-emerald-500/30 dark:hover:bg-emerald-500/10 dark:hover:border-emerald-500/50"
                      onClick={() => payMutation.mutate(tx.id)}
                      disabled={payMutation.isPending}
                    >
                      <Check className="h-4 w-4 mr-1.5" /> 
                      {payMutation.isPending ? "Ag. Processamento" : "Receber"}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
