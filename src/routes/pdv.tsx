import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { PdvCheckout } from "@/components/admin/pdv/pdv-checkout";
import { PdvSessionManagement } from "@/components/admin/pdv/pdv-session-management";
import { MonitorSmartphone, ArrowLeft, Loader2, Coins, Sun, Moon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useTheme } from "@/stores/theme";

export const Route = createFileRoute("/pdv")({
  component: PdvRouteComponent,
});

type ViewState = "loading" | "open_session" | "checkout" | "management";

function PdvRouteComponent() {
  const { theme, toggle: toggleTheme } = useTheme();
  const [view, setView] = useState<ViewState>("loading");
  const [session, setSession] = useState<any>(null);
  const [openingBalance, setOpeningBalance] = useState("");
  const [openingNotes, setOpeningNotes] = useState("");
  const [submittingOpen, setSubmittingOpen] = useState(false);

  const checkSessionStatus = async () => {
    setView("loading");
    try {
      const response = await api.get("/admin/pdv/session/status");
      const activeSession = response.data.data;
      
      if (activeSession && activeSession.status === "OPEN") {
        setSession(activeSession);
        setView("checkout");
      } else {
        setSession(null);
        setView("open_session");
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Erro ao verificar status do caixa.");
      setView("open_session");
    }
  };

  useEffect(() => {
    checkSessionStatus();
  }, []);

  const handleOpenSession = async (e: React.FormEvent) => {
    e.preventDefault();
    const balance = Number(openingBalance.replace(",", "."));
    if (isNaN(balance) || balance < 0) {
      toast.error("Por favor, informe um valor de abertura válido.");
      return;
    }

    setSubmittingOpen(true);
    try {
      const response = await api.post("/admin/pdv/session/open", {
        opening_balance: balance,
        notes: openingNotes || null,
      });
      toast.success("Caixa aberto com sucesso!");
      setSession(response.data.data);
      setView("checkout");
      setOpeningBalance("");
      setOpeningNotes("");
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Erro ao abrir o caixa.");
    } finally {
      setSubmittingOpen(false);
    }
  };

  if (view === "loading") {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background text-foreground font-mono">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-500" />
        <span className="mt-4 text-xs text-muted-foreground">Verificando status do caixa...</span>
      </div>
    );
  }

  if (view === "open_session") {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background text-foreground p-4">
        {/* Theme toggle absolute top right */}
        <div className="absolute top-4 right-4">
          <Button variant="ghost" size="icon" className="rounded-xl" onClick={toggleTheme} aria-label="Alternar tema">
            {theme === "dark" ? <Sun className="h-4 w-4 text-amber-500" /> : <Moon className="h-4 w-4" />}
          </Button>
        </div>

        <div className="w-full max-w-sm border border-border bg-card p-6 rounded-none shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-emerald-600" />
          
          <div className="mb-6 flex flex-col items-center text-center">
            <div className="mb-3 grid h-12 w-12 place-items-center bg-muted border border-border text-emerald-500 rounded-none">
              <MonitorSmartphone className="h-6 w-6" />
            </div>
            <h1 className="text-sm font-bold tracking-wider font-mono">FRENTE DE CAIXA (PDV)</h1>
            <p className="text-xs text-muted-foreground font-mono mt-1">
              Informe o saldo inicial para iniciar o caixa do dia.
            </p>
          </div>

          <form onSubmit={handleOpenSession} className="space-y-4">
            <div>
              <Label className="text-[10px] text-muted-foreground font-mono flex items-center gap-1">
                <Coins className="h-3 w-3 text-emerald-500" /> SALDO INICIAL DA GAVETA (R$)
              </Label>
              <Input
                type="text"
                placeholder="0,00"
                required
                className="mt-1.5 h-10 font-mono text-center text-base border-input bg-background text-foreground rounded-none focus-visible:ring-1 focus-visible:ring-emerald-600"
                value={openingBalance}
                onChange={(e) => setOpeningBalance(e.target.value)}
              />
              <p className="mt-2 text-[10px] text-muted-foreground font-mono leading-relaxed bg-muted/50 p-2 border border-border">
                💡 <strong>O que é isso?</strong> O Saldo Inicial (troco inicial) é o valor em dinheiro físico (moedas e cédulas) guardado na gaveta do caixa para dar troco. Não afeta as suas contas bancárias corporativas.
              </p>
            </div>

            <div>
              <Label className="text-[10px] text-muted-foreground font-mono">OBSERVAÇÕES DE ABERTURA</Label>
              <Input
                type="text"
                placeholder="Ex: Troco em moedas de R$ 0,50 e R$ 1,00"
                className="mt-1.5 h-9 border-input bg-background text-foreground rounded-none text-xs focus-visible:ring-1 focus-visible:ring-emerald-600"
                value={openingNotes}
                onChange={(e) => setOpeningNotes(e.target.value)}
              />
            </div>

            <Button
              type="submit"
              disabled={submittingOpen}
              className="w-full h-10 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-none text-xs font-mono tracking-wider cursor-pointer"
            >
              {submittingOpen ? "ABRINDO CAIXA..." : "ABRIR TURNO DE CAIXA"}
            </Button>
          </form>

          <div className="mt-4 border-t border-border pt-4 text-center">
            <a
              href="/admin"
              className="inline-flex items-center text-[10px] font-mono text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="mr-1 h-3.5 w-3.5" /> VOLTAR AO PAINEL ADMIN
            </a>
          </div>
        </div>
      </div>
    );
  }

  if (view === "checkout") {
    return (
      <PdvCheckout
        session={session}
        onManageSession={() => setView("management")}
      />
    );
  }

  if (view === "management") {
    return (
      <PdvSessionManagement
        session={session}
        onBackToCheckout={() => setView("checkout")}
        onSessionClosed={() => {
          setSession(null);
          setView("open_session");
        }}
      />
    );
  }

  return null;
}
