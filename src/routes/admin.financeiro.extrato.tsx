import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { api } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/financeiro/extrato")({
  component: Extrato,
});

function Extrato() {
  const { data, isLoading } = useQuery({
    queryKey: ['financial-statement'],
    queryFn: async () => {
      const res = await api.get('/admin/financial/transactions?status=PAID');
      return res.data;
    }
  });

  const formatter = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  const transactions = data?.data || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Extrato Consolidado</h1>
        <p className="text-muted-foreground font-medium">
          Histórico detalhado de movimentações financeiras.
        </p>
      </div>

      <div className="rounded-xl border border-border/50 bg-background/50 backdrop-blur-xl overflow-hidden shadow-2xl shadow-foreground/5">
        <div className="p-1">
          <Table>
            <TableHeader className="bg-muted/50 rounded-t-lg">
              <TableRow className="border-none hover:bg-transparent">
                <TableHead className="font-semibold text-muted-foreground rounded-tl-lg">Transação</TableHead>
                <TableHead className="font-semibold text-muted-foreground">Data</TableHead>
                <TableHead className="font-semibold text-muted-foreground">Conta</TableHead>
                <TableHead className="text-right font-semibold text-muted-foreground rounded-tr-lg">Valor</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading && <TableRow><TableCell colSpan={4} className="text-center py-16 text-muted-foreground font-medium">Carregando dados brilhantes...</TableCell></TableRow>}
              {!isLoading && transactions.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="text-center text-muted-foreground py-16 font-medium">
                    Nenhuma transação efetivada no período.
                  </TableCell>
                </TableRow>
              )}
              {transactions.map((t: any) => {
                const isIncome = t.type === 'IN';
                return (
                  <TableRow key={t.id} className="group border-b border-border/30 hover:bg-muted/30 transition-all cursor-default">
                    <TableCell className="py-4">
                      <div className="flex items-center gap-4">
                        <div className={`p-2 rounded-full ring-1 shadow-inner transition-transform group-hover:scale-110 ${isIncome ? 'bg-emerald-500/10 ring-emerald-500/20 text-emerald-600' : 'bg-rose-500/10 ring-rose-500/20 text-rose-600'}`}>
                          {isIncome ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownRight className="h-4 w-4" />}
                        </div>
                        <div>
                          <div className="font-bold text-foreground text-base tracking-tight">{t.description}</div>
                          <div className="text-xs text-muted-foreground font-medium mt-0.5">
                            {t.category?.name || 'Sem Categoria'}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground font-medium">
                      {t.payment_date ? format(new Date(t.payment_date), 'dd/MM/yyyy', { locale: ptBR }) : '-'}
                      <div className="text-xs opacity-70">{t.payment_date ? format(new Date(t.payment_date), 'HH:mm', { locale: ptBR }) : ''}</div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="font-medium bg-foreground/5 border-foreground/10 text-foreground/80 rounded-full px-3 py-0.5">
                        {t.account?.name || 'Conta Padrão'}
                      </Badge>
                    </TableCell>
                    <TableCell className={`text-right font-bold text-lg tracking-tight ${isIncome ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
                      {isIncome ? '+' : '-'}{formatter.format(Number(t.amount))}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
