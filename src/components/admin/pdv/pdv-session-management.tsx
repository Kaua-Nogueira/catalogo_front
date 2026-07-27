import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { currency } from "@/lib/format";
import { toast } from "sonner";
import { ArrowLeft, ArrowUpRight, ArrowDownRight, Coins, ScrollText, CheckCircle2, Sun, Moon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useTheme } from "@/stores/theme";

interface PdvSessionManagementProps {
  session: any;
  onBackToCheckout: () => void;
  onSessionClosed: () => void;
}

export function PdvSessionManagement({ session, onBackToCheckout, onSessionClosed }: PdvSessionManagementProps) {
  const { theme, toggle: toggleTheme } = useTheme();
  const [sessionTransactions, setSessionTransactions] = useState<any[]>([]);
  const [loadingTransactions, setLoadingTransactions] = useState(true);

  // Form states
  const [opType, setOpType] = useState<"IN" | "OUT">("IN");
  const [opAmount, setOpAmount] = useState("");
  const [opDescription, setOpDescription] = useState("");
  const [submittingOp, setSubmittingOp] = useState(false);

  // Close states
  const [closingBalance, setClosingBalance] = useState("");
  const [closingNotes, setClosingNotes] = useState("");
  const [submittingClose, setSubmittingClose] = useState(false);

  const fetchSessionTransactions = async () => {
    setLoadingTransactions(true);
    try {
      const res = await api.get("/admin/financial/transactions");
      const list = res.data.data.filter((t: any) => t.cash_session_id === session.id);
      setSessionTransactions(list);
    } catch (error) {
      console.error("Erro ao carregar movimentações do caixa:", error);
    } finally {
      setLoadingTransactions(false);
    }
  };

  useEffect(() => {
    fetchSessionTransactions();
  }, [session.id]);

  // Handle Sangria / Suprimento
  const handleOperationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const amount = Number(opAmount.replace(",", "."));
    if (isNaN(amount) || amount <= 0) {
      toast.error("Por favor, digite um valor válido.");
      return;
    }

    setSubmittingOp(true);
    try {
      await api.post("/admin/pdv/session/transaction", {
        type: opType,
        amount,
        description: opDescription || null,
      });

      toast.success(opType === "IN" ? "Reforço adicionado!" : "Sangria registrada!");
      setOpAmount("");
      setOpDescription("");
      fetchSessionTransactions();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Erro ao registrar operação.");
    } finally {
      setSubmittingOp(false);
    }
  };

  // Calculations
  const calculations = (() => {
    const opening = Number(session.opening_balance);
    const ins = sessionTransactions
      .filter((t) => t.type === "IN")
      .reduce((sum, t) => sum + Number(t.amount), 0);
    const outs = sessionTransactions
      .filter((t) => t.type === "OUT")
      .reduce((sum, t) => sum + Number(t.amount), 0);
    return {
      opening,
      ins,
      outs,
      expected: opening + ins - outs,
    };
  })();

  // Handle cashier closing
  const handleCloseSession = async (e: React.FormEvent) => {
    e.preventDefault();
    const closing = Number(closingBalance.replace(",", "."));
    if (isNaN(closing) || closing < 0) {
      toast.error("Por favor, digite o saldo de fechamento.");
      return;
    }

    setSubmittingClose(true);
    try {
      await api.post("/admin/pdv/session/close", {
        closing_balance: closing,
        notes: closingNotes || null,
      });

      toast.success("Caixa fechado com sucesso!");
      onSessionClosed();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Erro ao fechar o caixa.");
    } finally {
      setSubmittingClose(false);
    }
  };

  return (
    <div className="flex h-screen w-full flex-col bg-background text-foreground p-6 overflow-hidden">
      {/* Top Header */}
      <div className="mb-6 flex items-center justify-between border-b border-border pb-4 bg-background">
        <div>
          <h1 className="text-xl font-bold tracking-wider font-mono">GERENCIAMENTO DE CAIXA</h1>
          <p className="text-xs text-muted-foreground font-mono">
            Sessão #{session.id} | Iniciada em {new Date(session.opened_at).toLocaleString()}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {/* Theme switcher */}
          <Button variant="ghost" size="icon" className="h-9 w-9 rounded-none border border-border" onClick={toggleTheme} aria-label="Alternar tema">
            {theme === "dark" ? <Sun className="h-4 w-4 text-amber-500" /> : <Moon className="h-4 w-4" />}
          </Button>
          <Button
            onClick={onBackToCheckout}
            variant="outline"
            className="h-10 border-border hover:bg-muted rounded-none text-xs"
          >
            <ArrowLeft className="mr-2 h-4 w-4" /> Voltar para o Caixa
          </Button>
        </div>
      </div>

      <div className="grid flex-1 grid-cols-1 md:grid-cols-3 gap-6 overflow-hidden">
        {/* Left Col: Balance Summaries & Register Transactions History */}
        <div className="md:col-span-2 flex flex-col overflow-hidden space-y-6">
          {/* Metrics summary widgets */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="border border-border bg-card p-4 rounded-none">
              <span className="text-[10px] text-muted-foreground font-mono">SALDO INICIAL</span>
              <p className="font-mono text-lg font-bold mt-1 text-foreground">{currency(calculations.opening)}</p>
            </div>
            <div className="border border-border bg-card p-4 rounded-none">
              <span className="text-[10px] text-muted-foreground font-mono">ENTRADAS (+)</span>
              <p className="font-mono text-lg font-bold text-emerald-600 dark:text-emerald-400 mt-1">+{currency(calculations.ins)}</p>
            </div>
            <div className="border border-border bg-card p-4 rounded-none">
              <span className="text-[10px] text-muted-foreground font-mono">RETIRADAS (-)</span>
              <p className="font-mono text-lg font-bold text-rose-600 dark:text-rose-400 mt-1">-{currency(calculations.outs)}</p>
            </div>
            <div className="border border-emerald-500 bg-emerald-50 dark:bg-emerald-950/20 p-4 border-l-2 border-l-emerald-600 rounded-none">
              <span className="text-[10px] text-emerald-800 dark:text-emerald-400 font-mono font-bold">SALDO EM GAVETA</span>
              <p className="font-mono text-xl font-black text-emerald-755 dark:text-emerald-300 mt-1">{currency(calculations.expected)}</p>
            </div>
          </div>

          {/* Transactions list */}
          <div className="flex-1 flex flex-col border border-border bg-card overflow-hidden rounded-none">
            <div className="flex items-center gap-2 border-b border-border p-4">
              <ScrollText className="h-4 w-4 text-emerald-500" />
              <h2 className="text-xs font-bold tracking-wider font-mono">HISTÓRICO DA SESSÃO</h2>
            </div>
            <div className="flex-1 overflow-hidden">
              <ScrollArea className="h-full">
                {loadingTransactions ? (
                  <div className="p-10 text-center font-mono text-xs text-muted-foreground">Carregando transações...</div>
                ) : sessionTransactions.length === 0 ? (
                  <div className="p-10 text-center font-mono text-xs text-muted-foreground">
                    Nenhuma movimentação registrada nesta sessão.
                  </div>
                ) : (
                  <Table className="rounded-none">
                    <TableHeader className="bg-muted font-mono text-xs">
                      <TableRow className="border-border">
                        <TableHead className="text-muted-foreground">HORA</TableHead>
                        <TableHead className="text-muted-foreground">TIPO</TableHead>
                        <TableHead className="text-muted-foreground">DESCRIÇÃO</TableHead>
                        <TableHead className="text-right text-muted-foreground">VALOR</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {sessionTransactions.map((t) => (
                        <TableRow key={t.id} className="border-border hover:bg-muted/45">
                          <TableCell className="font-mono text-xs text-muted-foreground">
                            {new Date(t.created_at).toLocaleTimeString()}
                          </TableCell>
                          <TableCell>
                            {t.type === "IN" ? (
                              <Badge className="bg-emerald-100 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-800 rounded-none text-[9px] px-1 font-mono">
                                ENTRADA
                              </Badge>
                            ) : (
                              <Badge className="bg-rose-100 dark:bg-rose-950/40 text-rose-800 dark:text-rose-400 border border-rose-300 dark:border-rose-800 rounded-none text-[9px] px-1 font-mono">
                                RETIRADA
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell className="text-xs text-foreground max-w-[200px] truncate font-medium">
                            {t.description}
                          </TableCell>
                          <TableCell className={`text-right font-mono text-xs font-semibold ${t.type === 'IN' ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                            {t.type === "IN" ? "+" : "-"}{currency(t.amount)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </ScrollArea>
            </div>
          </div>
        </div>

        {/* Right Col: Forms (Sangria/Reforço & Close Session) */}
        <div className="flex flex-col space-y-6 overflow-y-auto pr-1">
          {/* Quick Operations card (Sangria/Suprimento) */}
          <div className="border border-border bg-card p-4 rounded-none">
            <h2 className="mb-4 text-xs font-bold tracking-wider font-mono border-b border-border pb-2 flex items-center gap-2">
              <Coins className="h-4 w-4 text-emerald-500" />
              SANGRIAS / SUPRIMENTOS
            </h2>

            <form onSubmit={handleOperationSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setOpType("IN")}
                  className={`h-8 font-mono text-xs border rounded-none flex items-center justify-center gap-1 cursor-pointer ${
                    opType === "IN"
                      ? "border-emerald-600 bg-emerald-100 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-400"
                      : "border-border bg-background text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <ArrowUpRight className="h-3.5 w-3.5" /> SUPRIMENTO
                </button>
                <button
                  type="button"
                  onClick={() => setOpType("OUT")}
                  className={`h-8 font-mono text-xs border rounded-none flex items-center justify-center gap-1 cursor-pointer ${
                    opType === "OUT"
                      ? "border-rose-600 bg-rose-100 dark:bg-rose-950/30 text-rose-800 dark:text-rose-400"
                      : "border-border bg-background text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <ArrowDownRight className="h-3.5 w-3.5" /> SANGRIA
                </button>
              </div>

              <div>
                <Label className="text-[10px] text-muted-foreground font-mono">VALOR (R$)</Label>
                <Input
                  type="text"
                  placeholder="0,00"
                  required
                  className="mt-1 h-9 font-mono border-input bg-background text-foreground rounded-none"
                  value={opAmount}
                  onChange={(e) => setOpAmount(e.target.value)}
                />
              </div>

              <div>
                <Label className="text-[10px] text-muted-foreground font-mono">DESCRITIVO / MOTIVO</Label>
                <Input
                  type="text"
                  placeholder="Ex: Troco inicial / Retirada p/ malote"
                  className="mt-1 h-9 border-input bg-background text-foreground rounded-none text-xs"
                  value={opDescription}
                  onChange={(e) => setOpDescription(e.target.value)}
                />
              </div>

              <Button
                type="submit"
                disabled={submittingOp}
                className="w-full h-9 bg-zinc-800 hover:bg-zinc-700 dark:bg-zinc-700 dark:hover:bg-zinc-600 text-white font-bold rounded-none text-xs font-mono tracking-wider cursor-pointer"
              >
                {submittingOp ? "REGISTRANDO..." : "CONFIRMAR REGISTRO"}
              </Button>
            </form>
          </div>

          {/* Close session card */}
          <div className="border border-border bg-card p-4 border-t-2 border-t-rose-500 rounded-none">
            <h2 className="mb-4 text-xs font-bold tracking-wider font-mono border-b border-border pb-2 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-rose-500" />
              FECHAR CAIXA DO DIA
            </h2>

            <form onSubmit={handleCloseSession} className="space-y-4">
              <div>
                <div className="flex justify-between items-baseline mb-1">
                  <Label className="text-[10px] text-muted-foreground font-mono">SALDO REAL CONFERIDO (R$)</Label>
                  <span className="text-[9px] font-mono text-muted-foreground">Esperado: {currency(calculations.expected)}</span>
                </div>
                <Input
                  type="text"
                  placeholder="0,00"
                  required
                  className="h-10 font-mono border-input bg-background text-foreground rounded-none text-base text-center"
                  value={closingBalance}
                  onChange={(e) => setClosingBalance(e.target.value)}
                />
              </div>

              <div>
                <Label className="text-[10px] text-muted-foreground font-mono">OBSERVAÇÕES DO FECHAMENTO</Label>
                <Input
                  type="text"
                  placeholder="Diferenças, motivos, etc (opcional)"
                  className="mt-1 h-9 border-input bg-background text-foreground rounded-none text-xs"
                  value={closingNotes}
                  onChange={(e) => setClosingNotes(e.target.value)}
                />
              </div>

              <Button
                type="submit"
                disabled={submittingClose}
                className="w-full h-10 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-none text-xs font-mono cursor-pointer"
              >
                {submittingClose ? "FINALIZANDO..." : "FECHAR TURNO AGORA"}
              </Button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
