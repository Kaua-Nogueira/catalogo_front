import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/admin/financeiro/contas")({
  component: ContasEBancos,
});

function ContasEBancos() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Caixas e Bancos</h2>
      </div>
      <div className="rounded-xl border border-border bg-card p-8 text-center text-muted-foreground">
        Em breve: Gestão de múltiplos caixas e integração bancária.
      </div>
    </div>
  );
}
