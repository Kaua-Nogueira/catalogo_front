import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Plus,
  Search,
  Upload,
  X,
  Pencil,
  Trash2,
  Barcode,
  ArrowUpDown,
  AlertTriangle,
  Package,
  TrendingUp,
  Wine,
  PackagePlus,
  PackageMinus,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  useAdminProducts,
  useAdminCategories,
  useCreateProduct,
  useUpdateProduct,
  useDeleteProduct,
  useAdjustStock,
} from "@/hooks/useAdminData";
import { currency } from "@/lib/format";
import { resolveAssetUrl } from "@/lib/api";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/produtos")({
  component: AdminProdutos,
});

const BAR_UNITS = [
  { value: "LATA", label: "Lata (350ml / 269ml)" },
  { value: "LONG_NECK", label: "Long Neck (330ml / 355ml)" },
  { value: "GARRAFA", label: "Garrafa (600ml / 1L)" },
  { value: "DOSE", label: "Dose (50ml)" },
  { value: "COPO", label: "Copo / Chopp (300ml / 500ml)" },
  { value: "JARRA", label: "Jarra (1L / 1.5L)" },
  { value: "PORCAO", label: "Porção / Petisco" },
  { value: "COMBO", label: "Combo / Balde" },
  { value: "UN", label: "Unidade Padrão (UN)" },
];

const BAR_BADGES = [
  "🍺 Mais Pedido",
  "❄️ Trincando / Gelada",
  "🍸 Alcoólico",
  "🥤 Não Alcoólico",
  "🕒 Happy Hour",
  "⭐ Artesanal",
  "🔥 Promoção",
  "🍟 Porção Grande",
];

const STOCK_REASONS = {
  IN: [
    { value: "COMPRA_REPOSICAO", label: "Compra de Fornecedor / Reposição de Fardo" },
    { value: "SOBRA_EVENTO", label: "Devolução / Sobra de Evento" },
    { value: "AJUSTE_ENTRADA", label: "Entrada Avulsa" },
  ],
  OUT: [
    { value: "QUEBRA_AVARIA", label: "Quebra de Garrafa / Avaria no Salão" },
    { value: "PERDA_CHOPP", label: "Perda / Espuma de Chopp / Serpentina" },
    { value: "PERDA_VALIDADE", label: "Validade Vencida / Descarte" },
    { value: "CONSUMO_INTERNO", label: "Consumo Interno / Cortesia da Casa" },
    { value: "AJUSTE_SAIDA", label: "Saída Avulsa / Correção" },
  ],
  SET: [
    { value: "AJUSTE_INVENTARIO", label: "Balanço / Contagem Física no Freezer" },
  ],
};

function AdminProdutos() {
  const { data: productsData, isLoading: loadingProducts } = useAdminProducts();
  const { data: categories = [], isLoading: loadingCategories } = useAdminCategories();
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const deleteProduct = useDeleteProduct();
  const adjustStockMutation = useAdjustStock();

  const [open, setOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState<number | null>(null);
  const [deleteProductId, setDeleteProductId] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [images, setImages] = useState<string[]>([]);

  // Quick Stock Adjustment Dialog State
  const [adjustModalOpen, setAdjustModalOpen] = useState(false);
  const [adjustingProduct, setAdjustingProduct] = useState<any>(null);
  const [adjustType, setAdjustType] = useState<"IN" | "OUT" | "SET">("IN");
  const [adjustQuantity, setAdjustQuantity] = useState("1");
  const [adjustReason, setAdjustReason] = useState("COMPRA_REPOSICAO");
  const [adjustNotes, setAdjustNotes] = useState("");

  const [form, setForm] = useState({
    name: "",
    barcode: "",
    description: "",
    price: "",
    costPrice: "",
    categoryId: "",
    unit: "LATA",
    status: "ativo",
    stock: "0",
    minStock: "5",
    badges: [] as string[],
    images: [] as string[],
  });

  const items = productsData || [];

  const resetForm = () => {
    setEditingProductId(null);
    setForm({
      name: "",
      barcode: "",
      description: "",
      price: "",
      costPrice: "",
      categoryId: "",
      unit: "LATA",
      status: "ativo",
      stock: "0",
      minStock: "5",
      badges: [],
      images: [],
    });
    setImages([]);
  };

  const handleEdit = (p: any) => {
    setEditingProductId(p.id);
    setForm({
      name: p.name,
      barcode: p.barcode || "",
      description: p.description || "",
      price: p.price ? p.price.toString().replace(".", ",") : "",
      costPrice: p.cost_price ? p.cost_price.toString().replace(".", ",") : "",
      categoryId: p.category_id ? p.category_id.toString() : "",
      unit: p.unit || "LATA",
      status: p.available ? "ativo" : "inativo",
      stock: p.stock !== undefined ? p.stock.toString() : "0",
      minStock: p.min_stock !== undefined ? p.min_stock.toString() : "5",
      badges: p.badges || [],
      images: [],
    });
    setImages([]);
    setOpen(true);
  };

  const handleOpenAdjust = (p: any) => {
    setAdjustingProduct(p);
    setAdjustType("IN");
    setAdjustQuantity("1");
    setAdjustReason("COMPRA_REPOSICAO");
    setAdjustNotes("");
    setAdjustModalOpen(true);
  };

  const filtered = useMemo(() => {
    return items.filter((p: any) => {
      const matchesName = p.name.toLowerCase().includes(search.toLowerCase());
      const matchesBarcode = p.barcode ? p.barcode.toLowerCase().includes(search.toLowerCase()) : false;
      return matchesName || matchesBarcode;
    });
  }, [items, search]);

  // Statistics for top bar
  const stats = useMemo(() => {
    const total = items.length;
    const lowStock = items.filter((p: any) => p.stock <= (p.min_stock ?? 5) && p.stock > 0).length;
    const outOfStock = items.filter((p: any) => p.stock <= 0).length;
    return { total, lowStock, outOfStock };
  }, [items]);

  if (loadingProducts || loadingCategories)
    return <div className="p-20 text-center font-mono text-sm text-muted-foreground">Carregando catálogo do bar...</div>;

  const handleFiles = (files: FileList | null) => {
    if (!files) return;
    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => setImages((prev) => [...prev, reader.result as string]);
      reader.readAsDataURL(file);
    });
  };

  const handleCurrencyInput = (value: string, setter: (val: string) => void) => {
    let numeric = value.replace(/\D/g, "");
    if (!numeric) {
      setter("");
      return;
    }
    const floatValue = parseInt(numeric, 10) / 100;
    const formatted = new Intl.NumberFormat("pt-BR", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(floatValue);
    setter(formatted);
  };

  // Profit Margin calculation
  const numericPrice = parseFloat(form.price.replace(/\./g, "").replace(",", ".")) || 0;
  const numericCost = parseFloat(form.costPrice.replace(/\./g, "").replace(",", ".")) || 0;
  const grossProfit = numericPrice - numericCost;
  const markupPercent = numericCost > 0 ? ((grossProfit / numericCost) * 100).toFixed(0) : null;
  const marginPercent = numericPrice > 0 ? ((grossProfit / numericPrice) * 100).toFixed(0) : null;

  // Stock preview on quick adjust modal
  const currentStockNum = adjustingProduct?.stock ?? 0;
  const qtyToAdjust = parseInt(adjustQuantity, 10) || 0;
  const previewStock =
    adjustType === "IN"
      ? currentStockNum + qtyToAdjust
      : adjustType === "OUT"
      ? Math.max(0, currentStockNum - qtyToAdjust)
      : qtyToAdjust;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Controle de Produtos & Estoque</h1>
            <Badge variant="outline" className="border-amber-500/30 bg-amber-500/10 text-amber-600 font-mono text-xs">
              Módulo Bar
            </Badge>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Cadastre bebidas, doses, combos e porções, com alerta de estoque mínimo e reposição rápida.
          </p>
        </div>

        <Dialog
          open={open}
          onOpenChange={(isOpen) => {
            setOpen(isOpen);
            if (!isOpen) resetForm();
          }}
        >
          <DialogTrigger asChild>
            <Button className="h-10 rounded-xl bg-primary shadow-sm hover:bg-primary/90" onClick={resetForm}>
              <Plus className="mr-1.5 h-4 w-4" /> Novo Item / Bebida
            </Button>
          </DialogTrigger>

          <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[620px]">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-lg">
                <Wine className="h-5 w-5 text-primary" />
                {editingProductId ? "Editar Item do Bar" : "Novo Item / Bebida do Bar"}
              </DialogTitle>
            </DialogHeader>

            <div className="grid gap-4 py-2 text-sm">
              {/* Product Name */}
              <div className="grid gap-2">
                <Label className="font-semibold">Nome do Item / Bebida *</Label>
                <Input
                  placeholder="Ex.: Cerveja Heineken 350ml, Caipirinha 51, Porção de Fritas..."
                  className="h-11 rounded-xl"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>

              {/* Barcode & Category */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label className="flex items-center gap-1.5 font-semibold">
                    <Barcode className="h-3.5 w-3.5 text-muted-foreground" /> Código de Barras / EAN
                  </Label>
                  <Input
                    placeholder="Bipe ou digite o código..."
                    className="h-11 rounded-xl font-mono text-xs"
                    value={form.barcode}
                    onChange={(e) => setForm({ ...form, barcode: e.target.value })}
                  />
                </div>

                <div className="grid gap-2">
                  <Label className="font-semibold">Categoria *</Label>
                  <Select
                    value={form.categoryId}
                    onValueChange={(v) => setForm({ ...form, categoryId: v })}
                  >
                    <SelectTrigger className="h-11 rounded-xl">
                      <SelectValue placeholder="Selecione a categoria" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((c: any) => (
                        <SelectItem key={c.id} value={c.id.toString()}>
                          {c.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Unit of measure & Stock fields */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="grid gap-2">
                  <Label className="font-semibold">Apresentação / Unidade</Label>
                  <Select
                    value={form.unit}
                    onValueChange={(v) => setForm({ ...form, unit: v })}
                  >
                    <SelectTrigger className="h-11 rounded-xl font-medium">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {BAR_UNITS.map((u) => (
                        <SelectItem key={u.value} value={u.value}>
                          {u.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid gap-2">
                  <Label className="font-semibold">Estoque Atual *</Label>
                  <Input
                    type="number"
                    min={0}
                    placeholder="0"
                    className="h-11 rounded-xl font-mono font-semibold"
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })}
                  />
                </div>

                <div className="grid gap-2">
                  <Label className="flex items-center gap-1 font-semibold text-amber-600 dark:text-amber-400">
                    <AlertTriangle className="h-3.5 w-3.5" /> Estoque Mínimo
                  </Label>
                  <Input
                    type="number"
                    min={0}
                    placeholder="5"
                    className="h-11 rounded-xl font-mono"
                    value={form.minStock}
                    onChange={(e) => setForm({ ...form, minStock: e.target.value })}
                  />
                </div>
              </div>

              {/* Price & Cost */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-muted/40 p-3 rounded-2xl border border-border/70">
                <div className="grid gap-1.5">
                  <Label className="font-semibold text-primary">Preço de Venda (R$) *</Label>
                  <Input
                    placeholder="0,00"
                    className="h-11 rounded-xl font-mono text-base font-bold bg-background"
                    value={form.price}
                    onChange={(e) => handleCurrencyInput(e.target.value, (val) => setForm({ ...form, price: val }))}
                  />
                  <span className="text-[11px] text-muted-foreground">Valor cobrado do cliente</span>
                </div>

                <div className="grid gap-1.5">
                  <Label className="font-semibold">Preço de Custo (R$)</Label>
                  <Input
                    placeholder="0,00"
                    className="h-11 rounded-xl font-mono text-base bg-background"
                    value={form.costPrice}
                    onChange={(e) => handleCurrencyInput(e.target.value, (val) => setForm({ ...form, costPrice: val }))}
                  />
                  <span className="text-[11px] text-muted-foreground">Custo de compra do insumo/garrafa</span>
                </div>

                {/* Profit calculation insight */}
                {numericPrice > 0 && numericCost > 0 && (
                  <div className="col-span-full flex items-center justify-between text-xs bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 p-2.5 rounded-xl border border-emerald-500/20">
                    <span className="flex items-center gap-1 font-medium">
                      <TrendingUp className="h-3.5 w-3.5" /> Lucro Bruto Estimado:
                    </span>
                    <span className="font-bold font-mono">
                      {currency(grossProfit)} ({marginPercent}% margem / {markupPercent}% markup)
                    </span>
                  </div>
                )}
              </div>

              {/* Description */}
              <div className="grid gap-2">
                <Label>Descrição / Ingredientes (Opcional)</Label>
                <Textarea
                  placeholder="Ex.: Cerveja puro malte gelada / 500g de batata com queijo e bacon crocante..."
                  className="min-h-20 rounded-xl"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>

              {/* Bar Badges */}
              <div className="grid gap-2">
                <Label className="font-semibold">Etiquetas do Bar</Label>
                <div className="flex flex-wrap gap-2 pt-1">
                  {BAR_BADGES.map((badge) => {
                    const isSelected = form.badges.includes(badge);
                    return (
                      <button
                        key={badge}
                        type="button"
                        onClick={() => {
                          const next = isSelected
                            ? form.badges.filter((b) => b !== badge)
                            : [...form.badges, badge];
                          setForm({ ...form, badges: next });
                        }}
                        className={cn(
                          "rounded-full px-3 py-1.5 text-xs font-medium border transition-colors cursor-pointer",
                          isSelected
                            ? "bg-primary text-primary-foreground border-primary"
                            : "bg-muted/60 text-muted-foreground border-border hover:bg-muted"
                        )}
                      >
                        {badge}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Images */}
              <div className="grid gap-2">
                <Label>Foto do Produto / Garrafa</Label>
                <label
                  htmlFor="file-upload"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    handleFiles(e.dataTransfer.files);
                  }}
                  className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-border py-6 text-center transition hover:border-foreground/40 bg-muted/20"
                >
                  <div className="grid h-9 w-9 place-items-center rounded-xl bg-muted">
                    <Upload className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <p className="text-xs font-medium">Arraste a foto ou clique para enviar</p>
                  <input
                    id="file-upload"
                    type="file"
                    multiple
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleFiles(e.target.files)}
                  />
                </label>
                {images.length > 0 && (
                  <div className="mt-2 grid grid-cols-4 gap-2">
                    {images.map((src, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="group relative aspect-square overflow-hidden rounded-xl border border-border"
                      >
                        <img src={src} alt="" className="h-full w-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setImages((prev) => prev.filter((_, idx) => idx !== i))}
                          className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-black/60 text-white opacity-0 transition group-hover:opacity-100"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>

              {/* Status Switch */}
              <div className="flex items-center justify-between rounded-2xl border border-border p-4 bg-muted/20">
                <div>
                  <p className="text-sm font-medium">Disponível para venda</p>
                  <p className="text-xs text-muted-foreground">Aparecerá ativo no PDV e cardápio</p>
                </div>
                <Switch
                  checked={form.status === "ativo"}
                  onCheckedChange={(c) => setForm({ ...form, status: c ? "ativo" : "inativo" })}
                />
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setOpen(false)} className="rounded-xl">
                Cancelar
              </Button>
              <Button
                disabled={createProduct.isPending || updateProduct.isPending}
                onClick={() => {
                  if (!form.name || !form.price || !form.categoryId) {
                    toast.error("Preencha os campos obrigatórios (Nome, Categoria e Preço de Venda)");
                    return;
                  }

                  const slug = form.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, "");
                  const parsedPrice = parseFloat(form.price.replace(/\./g, "").replace(",", "."));
                  const parsedCostPrice = form.costPrice ? parseFloat(form.costPrice.replace(/\./g, "").replace(",", ".")) : null;

                  const payload = {
                    category_id: parseInt(form.categoryId, 10),
                    name: form.name,
                    slug: slug,
                    barcode: form.barcode || null,
                    description: form.description || null,
                    price: parsedPrice,
                    cost_price: parsedCostPrice,
                    unit: form.unit,
                    available: form.status === "ativo",
                    stock: parseInt(form.stock, 10) || 0,
                    min_stock: parseInt(form.minStock, 10) || 0,
                    badges: form.badges,
                    images: images,
                  };

                  if (editingProductId) {
                    updateProduct.mutate(
                      { id: editingProductId, data: payload },
                      {
                        onSuccess: () => {
                          toast.success("Item do bar atualizado com sucesso!");
                          setOpen(false);
                          resetForm();
                        },
                        onError: () => toast.error("Erro ao atualizar item"),
                      }
                    );
                  } else {
                    createProduct.mutate(payload, {
                      onSuccess: () => {
                        toast.success("Item cadastrado com sucesso!");
                        setOpen(false);
                        resetForm();
                      },
                      onError: () => toast.error("Erro ao criar item"),
                    });
                  }
                }}
                className="rounded-xl bg-primary text-primary-foreground"
              >
                {createProduct.isPending || updateProduct.isPending
                  ? "Salvando..."
                  : editingProductId
                  ? "Atualizar Item"
                  : "Cadastrar no Bar"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Bar Stock Summary Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="flex items-center gap-3.5 rounded-2xl border border-border bg-card p-4 shadow-sm">
          <div className="grid h-11 w-11 place-items-center rounded-xl bg-primary/10 text-primary">
            <Package className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">Total de Produtos</p>
            <p className="text-xl font-bold font-mono tracking-tight">{stats.total} itens</p>
          </div>
        </div>

        <div className="flex items-center gap-3.5 rounded-2xl border border-border bg-card p-4 shadow-sm">
          <div className="grid h-11 w-11 place-items-center rounded-xl bg-amber-500/10 text-amber-600">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">Estoque Baixo (Repor)</p>
            <p className="text-xl font-bold font-mono tracking-tight text-amber-600">{stats.lowStock} itens</p>
          </div>
        </div>

        <div className="flex items-center gap-3.5 rounded-2xl border border-border bg-card p-4 shadow-sm">
          <div className="grid h-11 w-11 place-items-center rounded-xl bg-destructive/10 text-destructive">
            <PackageMinus className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">Esgotados</p>
            <p className="text-xl font-bold font-mono tracking-tight text-destructive">{stats.outOfStock} itens</p>
          </div>
        </div>
      </div>

      {/* Table & Search */}
      <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por nome do produto ou código de barras..."
              className="h-10 rounded-xl pl-9 font-mono text-sm"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs text-muted-foreground bg-muted/30">
                <th className="px-4 py-3 font-semibold">Item / Bebida</th>
                <th className="px-4 py-3 font-semibold">Categoria</th>
                <th className="px-4 py-3 font-semibold">Preço Venda</th>
                <th className="px-4 py-3 font-semibold">Custo</th>
                <th className="px-4 py-3 font-semibold">Estoque</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold text-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p: any) => {
                const cat = categories.find((c: any) => c.id === p.category_id);
                const isOutOfStock = (p.stock ?? 0) <= 0;
                const isLowStock = !isOutOfStock && p.stock <= (p.min_stock ?? 5);

                return (
                  <tr
                    key={p.id}
                    className="border-b border-border/60 last:border-0 hover:bg-muted/40 transition-colors"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={resolveAssetUrl(p.images?.[0]?.path || p.images?.[0]) ?? "/placeholder-drink.png"}
                          alt=""
                          className="h-10 w-10 shrink-0 rounded-xl object-cover border border-border bg-muted/40"
                          onError={(e) => {
                            (e.target as HTMLElement).style.display = "none";
                          }}
                        />
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-foreground">{p.name}</p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-[11px] text-muted-foreground font-mono">
                              {p.unit || "UN"}
                            </span>
                            {p.barcode && (
                              <span className="flex items-center gap-0.5 text-[10px] text-muted-foreground bg-muted px-1.5 py-0.2 rounded font-mono">
                                <Barcode className="h-2.5 w-2.5" /> {p.barcode}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{cat?.name || "-"}</td>
                    <td className="px-4 py-3 font-bold font-mono">{currency(p.price)}</td>
                    <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                      {p.cost_price ? currency(p.cost_price) : "-"}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span
                          className={cn(
                            "font-mono font-bold text-xs px-2.5 py-1 rounded-lg border",
                            isOutOfStock
                              ? "bg-destructive/10 text-destructive border-destructive/20"
                              : isLowStock
                              ? "bg-amber-500/10 text-amber-600 border-amber-500/20"
                              : "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                          )}
                        >
                          {p.stock ?? 0} {p.unit || "un"}
                        </span>
                        {isLowStock && (
                          <span title="Estoque abaixo do mínimo!" className="text-amber-500">
                            <AlertTriangle className="h-3.5 w-3.5" />
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        variant="outline"
                        className={cn(
                          "rounded-full font-mono text-[11px]",
                          p.available
                            ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-600"
                            : "border-muted-foreground/30 bg-muted text-muted-foreground"
                        )}
                      >
                        {p.available ? "Ativo" : "Inativo"}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        {/* Quick Stock Adjustment Button */}
                        <Button
                          variant="ghost"
                          size="icon"
                          title="Ajustar / Repor Estoque"
                          className="h-8 w-8 rounded-lg hover:bg-primary/10 hover:text-primary transition-colors cursor-pointer"
                          onClick={() => handleOpenAdjust(p)}
                        >
                          <ArrowUpDown className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          title="Editar Item"
                          className="h-8 w-8 rounded-lg cursor-pointer"
                          onClick={() => handleEdit(p)}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          title="Remover"
                          className="h-8 w-8 rounded-lg text-destructive hover:text-destructive cursor-pointer"
                          onClick={() => setDeleteProductId(p.id)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-16 text-center text-sm text-muted-foreground font-mono">
                    Nenhum produto cadastrado ou encontrado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick Stock Adjustment Dialog */}
      <Dialog open={adjustModalOpen} onOpenChange={setAdjustModalOpen}>
        <DialogContent className="sm:max-w-[480px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base font-bold">
              <ArrowUpDown className="h-4 w-4 text-primary" />
              Movimentação de Estoque
            </DialogTitle>
          </DialogHeader>

          {adjustingProduct && (
            <div className="space-y-4 py-2 text-sm">
              {/* Product Header */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-muted/40 border border-border">
                <div>
                  <p className="font-bold text-foreground">{adjustingProduct.name}</p>
                  <p className="text-xs text-muted-foreground font-mono">
                    Unidade: {adjustingProduct.unit || "UN"}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-muted-foreground">Estoque Atual</p>
                  <p className="text-lg font-bold font-mono text-primary">
                    {adjustingProduct.stock} {adjustingProduct.unit || "un"}
                  </p>
                </div>
              </div>

              {/* Operation Type Selector */}
              <div className="grid gap-2">
                <Label className="font-semibold">Tipo de Movimentação</Label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setAdjustType("IN");
                      setAdjustReason("COMPRA_REPOSICAO");
                    }}
                    className={cn(
                      "flex flex-col items-center justify-center p-2.5 rounded-xl border text-xs font-semibold gap-1 transition-all cursor-pointer",
                      adjustType === "IN"
                        ? "bg-emerald-500/10 border-emerald-500 text-emerald-600 font-bold"
                        : "bg-muted/40 border-border text-muted-foreground hover:bg-muted"
                    )}
                  >
                    <PackagePlus className="h-4 w-4" />
                    + Entrada
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setAdjustType("OUT");
                      setAdjustReason("QUEBRA_AVARIA");
                    }}
                    className={cn(
                      "flex flex-col items-center justify-center p-2.5 rounded-xl border text-xs font-semibold gap-1 transition-all cursor-pointer",
                      adjustType === "OUT"
                        ? "bg-destructive/10 border-destructive text-destructive font-bold"
                        : "bg-muted/40 border-border text-muted-foreground hover:bg-muted"
                    )}
                  >
                    <PackageMinus className="h-4 w-4" />
                    - Baixa / Quebra
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setAdjustType("SET");
                      setAdjustReason("AJUSTE_INVENTARIO");
                    }}
                    className={cn(
                      "flex flex-col items-center justify-center p-2.5 rounded-xl border text-xs font-semibold gap-1 transition-all cursor-pointer",
                      adjustType === "SET"
                        ? "bg-primary/10 border-primary text-primary font-bold"
                        : "bg-muted/40 border-border text-muted-foreground hover:bg-muted"
                    )}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    = Contagem
                  </button>
                </div>
              </div>

              {/* Quantity */}
              <div className="grid gap-2">
                <Label className="font-semibold">
                  {adjustType === "SET" ? "Nova Quantidade Física Contada *" : "Quantidade a Movimentar *"}
                </Label>
                <Input
                  type="number"
                  min={adjustType === "SET" ? 0 : 1}
                  className="h-11 rounded-xl font-mono text-base font-bold text-center"
                  value={adjustQuantity}
                  onChange={(e) => setAdjustQuantity(e.target.value)}
                />
              </div>

              {/* Reason Select */}
              <div className="grid gap-2">
                <Label className="font-semibold">Motivo da Movimentação *</Label>
                <Select value={adjustReason} onValueChange={setAdjustReason}>
                  <SelectTrigger className="h-11 rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STOCK_REASONS[adjustType].map((r) => (
                      <SelectItem key={r.value} value={r.value}>
                        {r.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Notes */}
              <div className="grid gap-2">
                <Label>Observação / Nota (Opcional)</Label>
                <Input
                  placeholder="Ex.: Fardo recebido da distribuidora / Garrafa caiu no salão..."
                  className="h-10 rounded-xl"
                  value={adjustNotes}
                  onChange={(e) => setAdjustNotes(e.target.value)}
                />
              </div>

              {/* Preview resultant stock */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-primary/5 border border-primary/20 text-xs">
                <span className="text-muted-foreground">Estoque resultante após gravação:</span>
                <span className="font-mono font-bold text-sm text-primary">
                  {previewStock} {adjustingProduct.unit || "un"}
                </span>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setAdjustModalOpen(false)} className="rounded-xl">
              Cancelar
            </Button>
            <Button
              disabled={adjustStockMutation.isPending || !adjustQuantity || parseInt(adjustQuantity, 10) < 0}
              onClick={() => {
                if (!adjustingProduct) return;
                const qty = parseInt(adjustQuantity, 10);
                if (isNaN(qty) || (adjustType !== "SET" && qty <= 0)) {
                  toast.error("Informe uma quantidade válida para a movimentação.");
                  return;
                }

                adjustStockMutation.mutate(
                  {
                    id: adjustingProduct.id,
                    data: {
                      type: adjustType,
                      quantity: qty,
                      reason: adjustReason,
                      notes: adjustNotes || undefined,
                    },
                  },
                  {
                    onSuccess: () => {
                      toast.success("Estoque atualizado com sucesso!");
                      setAdjustModalOpen(false);
                    },
                    onError: () => toast.error("Erro ao registrar movimentação de estoque"),
                  }
                );
              }}
              className="rounded-xl bg-primary text-primary-foreground font-semibold"
            >
              {adjustStockMutation.isPending ? "Gravando..." : "Confirmar Movimentação"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={deleteProductId !== null}
        onOpenChange={(open) => !open && setDeleteProductId(null)}
        title="Remover produto do bar"
        description="Tem certeza que deseja remover este produto? Esta ação não pode ser desfeita."
        isLoading={deleteProduct.isPending}
        onConfirm={() => {
          if (deleteProductId !== null) {
            deleteProduct.mutate(deleteProductId, {
              onSuccess: () => {
                toast.success("Produto removido com sucesso");
                setDeleteProductId(null);
              },
              onError: () => toast.error("Erro ao remover produto"),
            });
          }
        }}
      />
    </div>
  );
}
