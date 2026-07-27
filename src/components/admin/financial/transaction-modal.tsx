import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { api } from "@/lib/api";

interface TransactionModalProps {
  type: "IN" | "OUT";
  triggerText?: string;
}

export function TransactionModal({ type, triggerText }: TransactionModalProps) {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  
  const [formData, setFormData] = useState({
    description: "",
    amount: "",
    due_date: "",
    financial_account_id: "",
    financial_category_id: ""
  });

  const { data: accounts } = useQuery({
    queryKey: ['financial-accounts'],
    queryFn: async () => {
      const res = await api.get('/admin/financial/accounts');
      return res.data;
    }
  });

  const { data: categories } = useQuery({
    queryKey: ['financial-categories', type],
    queryFn: async () => {
      const res = await api.get(`/admin/financial/categories?type=${type}`);
      return res.data;
    }
  });

  const mutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await api.post('/admin/financial/transactions', {
        ...data,
        type,
        status: 'PENDING'
      });
      return res.data;
    },
    onSuccess: () => {
      toast.success(type === 'IN' ? 'Receita cadastrada!' : 'Despesa cadastrada!');
      queryClient.invalidateQueries({ queryKey: [type === 'IN' ? 'financial-receivable' : 'financial-payable'] });
      queryClient.invalidateQueries({ queryKey: ['financial-dashboard'] });
      setOpen(false);
      setFormData({ description: "", amount: "", due_date: "", financial_account_id: "", financial_category_id: "" });
    },
    onError: () => {
      toast.error("Ocorreu um erro. Verifique se você tem ao menos 1 caixa e 1 categoria cadastrados no sistema.");
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutation.mutate(formData);
  };

  const isIncome = type === 'IN';
  const defaultTriggerText = isIncome ? 'NOVA RECEITA' : 'NOVA DESPESA';
  const displayTriggerText = triggerText || defaultTriggerText;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button 
          size="sm"
          className={`transition-all shadow-sm ${
            isIncome 
              ? 'bg-emerald-600 hover:bg-emerald-700 text-white' 
              : 'bg-rose-600 hover:bg-rose-700 text-white'
          }`}
        >
          {displayTriggerText}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] rounded-xl border border-border/50 shadow-lg">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold tracking-tight">
            {isIncome ? 'Nova Receita' : 'Nova Despesa'}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 pt-4">
          <div className="space-y-2">
            <Label htmlFor="description" className="text-sm font-medium">Descrição</Label>
            <Input 
              id="description" 
              required
              className="rounded-lg border-border/50 focus-visible:ring-emerald-500/20"
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              placeholder={isIncome ? "Ex: Venda Balcão" : "Ex: Conta de Luz"}
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="amount" className="text-sm font-medium">Valor (R$)</Label>
              <Input 
                id="amount" 
                type="number" 
                step="0.01" 
                min="0.01"
                required
                className="rounded-lg border-border/50 focus-visible:ring-emerald-500/20 font-medium text-base"
                value={formData.amount}
                onChange={(e) => setFormData({...formData, amount: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="due_date" className="text-sm font-medium">Vencimento</Label>
              <Input 
                id="due_date" 
                type="date" 
                required
                className="rounded-lg border-border/50 focus-visible:ring-emerald-500/20"
                value={formData.due_date}
                onChange={(e) => setFormData({...formData, due_date: e.target.value})}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-sm font-medium">Caixa / Conta</Label>
            <Select 
              value={formData.financial_account_id}
              onValueChange={(val) => setFormData({...formData, financial_account_id: val})}
              required
            >
              <SelectTrigger className="rounded-lg border-border/50 focus:ring-emerald-500/20">
                <SelectValue placeholder="Selecione um caixa" />
              </SelectTrigger>
              <SelectContent className="rounded-lg border-border/50">
                {accounts?.data?.map((acc: any) => (
                  <SelectItem key={acc.id} value={acc.id.toString()}>{acc.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label className="text-sm font-medium">Categoria</Label>
            <Select 
              value={formData.financial_category_id}
              onValueChange={(val) => setFormData({...formData, financial_category_id: val})}
              required
            >
              <SelectTrigger className="rounded-lg border-border/50 focus:ring-emerald-500/20">
                <SelectValue placeholder="Selecione uma categoria" />
              </SelectTrigger>
              <SelectContent className="rounded-lg border-border/50">
                {categories?.data?.map((cat: any) => (
                  <SelectItem key={cat.id} value={cat.id.toString()}>{cat.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t border-border/50 mt-2">
            <Button 
              type="button" 
              variant="outline" 
              className="rounded-lg border-border/50"
              onClick={() => setOpen(false)}
            >
              Cancelar
            </Button>
            <Button 
              type="submit" 
              disabled={mutation.isPending}
              className={`rounded-lg font-medium text-white shadow-sm ${
                isIncome ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-rose-600 hover:bg-rose-700'
              }`}
            >
              {mutation.isPending ? "Processando..." : "Confirmar"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
