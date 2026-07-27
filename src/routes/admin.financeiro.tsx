import { createFileRoute, Outlet } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/financeiro")({
  component: FinancialLayout,
});

function FinancialLayout() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Gestão Financeira</h1>
        <p className="text-muted-foreground mt-1">Acompanhe seu fluxo de caixa, receitas e despesas.</p>
      </div>

      <Outlet />
    </div>
  );
}
