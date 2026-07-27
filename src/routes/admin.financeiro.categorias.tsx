import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/admin/financeiro/categorias")({
  component: PlanoContas,
});

function PlanoContas() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Plano de Contas</h2>
      </div>
      <div className="rounded-xl border border-border bg-card p-8 text-center text-muted-foreground">
        Em breve: Gestão do plano de contas de receitas e despesas.
      </div>
    </div>
  );
}
