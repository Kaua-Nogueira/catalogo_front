import { useState, useMemo, useEffect, useRef } from "react";
import { useAdminProducts, useAdminCategories } from "@/hooks/useAdminData";
import { api } from "@/lib/api";
import { currency } from "@/lib/format";
import { toast } from "sonner";
import { Search, ShoppingCart, Plus, Minus, Trash2, ArrowLeft, Coins, Landmark, CreditCard, ChevronRight, Sun, Moon, Keyboard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useQueryClient } from "@tanstack/react-query";
import { useTheme } from "@/stores/theme";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

interface PdvCheckoutProps {
  session: any;
  onManageSession: () => void;
}

interface CartItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
  stock: number;
}

export function PdvCheckout({ session, onManageSession }: PdvCheckoutProps) {
  const { theme, toggle: toggleTheme } = useTheme();
  const queryClient = useQueryClient();
  const { data: products = [], isLoading: loadingProducts } = useAdminProducts();
  const { data: categories = [], isLoading: loadingCategories } = useAdminCategories();

  const [search, setSearch] = useState("");
  const [activeSearchIndex, setActiveSearchIndex] = useState(0);
  const [nextQuantity, setNextQuantity] = useState(1);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [customerName, setCustomerName] = useState("");
  const qtyInputRef = useRef<HTMLInputElement>(null);
  const [phone, setPhone] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Dinheiro");

  // Sale Confirmation Modal
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [amountReceived, setAmountReceived] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Input ref for barcode/search focusing
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Focus search input on mount
  useEffect(() => {
    searchInputRef.current?.focus();
  }, []);

  // Helper to resolve product image URL correctly
  const getProductImageUrl = (p: any) => {
    if (!p.images || p.images.length === 0) return null;
    const image = p.images[0];
    const path = image.path || image;
    if (!path) return null;
    if (typeof path === "string" && path.startsWith("/storage")) {
      const backendUrl = import.meta.env.VITE_API_URL
        ? import.meta.env.VITE_API_URL.replace("/api/v1", "")
        : "http://localhost:8000";
      return `${backendUrl}${path}`;
    }
    return path;
  };

  // Keyboard Shortcuts Listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // F2 -> Focus Search Input
      if (e.key === "F2") {
        e.preventDefault();
        searchInputRef.current?.focus();
        toast.info("Campo de busca focado!");
      }
      // F3 -> Focus Quantity Input
      if (e.key === "F3") {
        e.preventDefault();
        qtyInputRef.current?.focus();
        qtyInputRef.current?.select();
        toast.info("Quantidade focada!");
      }
      // F8 -> Toggle Payment Method
      if (e.key === "F8") {
        e.preventDefault();
        setPaymentMethod((prev) => {
          if (prev === "Dinheiro") return "Pix";
          if (prev === "Pix") return "Cartão";
          return "Dinheiro";
        });
        toast.info("Meio de pagamento alterado!");
      }
      // F9 -> Open Checkout/Payment Modal
      if (e.key === "F9") {
        e.preventDefault();
        if (cart.length > 0) {
          setIsConfirmOpen(true);
        } else {
          toast.warning("Adicione produtos ao carrinho antes de finalizar.");
        }
      }
      // F12 -> Go to Cashier Management
      if (e.key === "F12") {
        e.preventDefault();
        onManageSession();
      }
      // Esc -> Close Confirmation Modal or clear search
      if (e.key === "Escape") {
        if (isConfirmOpen) {
          setIsConfirmOpen(false);
        } else {
          setSearch("");
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [cart, isConfirmOpen, onManageSession]);

  // Parser logic:
  const parseSearchQuery = (query: string) => {
    const trimmed = query.trim();
    const match = trimmed.match(/^(\d+)\s*[*xX]\s*(.*)$/);
    if (match) {
      return {
        quantity: parseInt(match[1], 10),
        searchQuery: match[2].trim(),
      };
    }
    return {
      quantity: 1,
      searchQuery: trimmed,
    };
  };

  // Parsed search info
  const parsedSearch = useMemo(() => {
    return parseSearchQuery(search);
  }, [search]);

  // Cart operations
  const addToCart = (product: any, qty = 1) => {
    if (product.stock <= 0) {
      toast.error(`Produto "${product.name}" sem estoque disponível!`);
      return;
    }

    const finalQty = qty > 1 ? qty : nextQuantity;

    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        const nextQty = existing.quantity + finalQty;
        if (nextQty > product.stock) {
          toast.error(`Quantidade limite de estoque atingida (${product.stock} unidades)`);
          return prev;
        }
        return prev.map((item) =>
          item.id === product.id ? { ...item, quantity: nextQty } : item
        );
      }
      if (finalQty > product.stock) {
        toast.error(`Quantidade solicitada (${finalQty}) maior que o estoque (${product.stock})`);
        return prev;
      }
      return [...prev, { id: product.id, name: product.name, price: Number(product.price), quantity: finalQty, stock: product.stock }];
    });
    setNextQuantity(1);
    setSearch(""); // clear search query on selection
    searchInputRef.current?.focus(); // keep focus on barcode input
  };

  const updateQuantity = (id: number, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.id === id) {
            const nextQty = item.quantity + delta;
            if (nextQty > item.stock) {
              toast.error(`Quantidade limite de estoque atingida (${item.stock} unidades)`);
              return item;
            }
            return { ...item, quantity: nextQty };
          }
          return item;
        })
        .filter((item) => item.quantity > 0)
    );
  };

  const updateQuantityTo = (id: number, newQty: number) => {
    setCart((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          if (newQty > item.stock) {
            toast.error(`Quantidade limite de estoque atingida (${item.stock} unidades)`);
            return { ...item, quantity: item.stock };
          }
          return { ...item, quantity: newQty };
        }
        return item;
      })
    );
  };

  const removeFromCart = (id: number) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const clearCart = () => {
    setCart([]);
    setCustomerName("");
    setPhone("");
    setPaymentMethod("Dinheiro");
  };

  // Search filter using parsed query
  const searchResults = useMemo(() => {
    const query = parsedSearch.searchQuery;
    if (!query) return [];
    return products.filter((p: any) => {
      const matchesName = p.name.toLowerCase().includes(query.toLowerCase());
      const matchesId = p.id.toString() === query;
      return (matchesName || matchesId) && p.available;
    });
  }, [products, parsedSearch]);

  // Reset active search index on search results change
  useEffect(() => {
    setActiveSearchIndex(0);
  }, [searchResults]);

  const handleSearchInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (searchResults.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveSearchIndex((prev) => (prev + 1) % searchResults.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveSearchIndex((prev) => (prev - 1 + searchResults.length) % searchResults.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (searchResults[activeSearchIndex]) {
        addToCart(searchResults[activeSearchIndex], parsedSearch.quantity);
        setActiveSearchIndex(0);
      }
    } else if (e.key === "Escape") {
      e.preventDefault();
      setSearch("");
      setActiveSearchIndex(0);
    }
  };

  // Handle Enter in search box: adds first match directly
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchResults.length > 0) {
      addToCart(searchResults[0], parsedSearch.quantity);
    } else if (search.trim()) {
      toast.error("Nenhum produto correspondente encontrado.");
    }
  };

  // Calculations
  const total = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }, [cart]);

  const change = useMemo(() => {
    const received = Number(amountReceived.replace(",", "."));
    if (isNaN(received) || received < total) return 0;
    return received - total;
  }, [amountReceived, total]);

  // Checkout submission
  const handleCheckout = async () => {
    if (cart.length === 0) {
      toast.error("O carrinho está vazio.");
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        items: cart.map((item) => ({
          productId: item.id,
          quantity: item.quantity,
        })),
        customer_name: customerName || "Consumidor Final",
        phone: phone || null,
        payment_method: paymentMethod,
      };

      await api.post("/admin/pdv/sales", payload);
      toast.success("Venda finalizada com sucesso!");
      clearCart();
      setIsConfirmOpen(false);
      setAmountReceived("");
      queryClient.invalidateQueries({ queryKey: ["adminProducts"] });
      queryClient.invalidateQueries({ queryKey: ["adminDashboard"] });
      searchInputRef.current?.focus();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Erro ao processar a venda.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Select quick favorites (default first 4 available products with stock)
  const favorites = useMemo(() => {
    return products.filter((p: any) => p.available && p.stock > 0).slice(0, 4);
  }, [products]);

  return (
    <div className="flex h-screen w-full flex-col overflow-hidden bg-background text-foreground select-none">
      {/* Header - Scaled height to h-16 & texts to text-sm */}
      <header className="flex h-16 shrink-0 items-center justify-between border-b border-border bg-card px-4">
        <div className="flex items-center gap-3">
          <Badge className="bg-emerald-100 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-800 rounded-none font-mono text-xs px-2.5 py-0.5">
            CAIXA LIVRE
          </Badge>
          <span className="text-sm text-muted-foreground font-mono hidden sm:inline">
            Operador: <strong>{session?.user?.name || "Administrador"}</strong> | Caixa: <strong>#{session?.id}</strong>
          </span>
        </div>
        <div className="flex items-center gap-2">
          {/* Theme switcher */}
          <Button variant="ghost" size="icon" className="h-10 w-10 rounded-none border border-border" onClick={toggleTheme} aria-label="Alternar tema">
            {theme === "dark" ? <Sun className="h-4 w-4 text-amber-500" /> : <Moon className="h-4 w-4" />}
          </Button>
          <Button
            onClick={onManageSession}
            variant="outline"
            className="h-10 border-border hover:bg-muted rounded-none text-xs px-4 font-mono cursor-pointer"
          >
            <Coins className="mr-2 h-4.5 w-4.5 text-emerald-500" />
            [F12] Gerenciar Turno
          </Button>
          <Button
            asChild
            variant="ghost"
            className="h-10 hover:bg-muted rounded-none text-xs px-4 text-muted-foreground hover:text-foreground font-mono"
          >
            <a href="/admin">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Sair
            </a>
          </Button>
        </div>
      </header>

      {/* Main Grid */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Side: Scan & Items List Table */}
        <section className="flex flex-1 flex-col overflow-hidden p-5 space-y-4 bg-background">
          {/* Scan Barcode / Search Box - Qtd Input + Search Input Row */}
          <form onSubmit={handleSearchSubmit} className="relative z-20">
            <div className="flex gap-3">
              <div className="w-28 shrink-0 relative">
                <Input
                  ref={qtyInputRef}
                  type="number"
                  min="1"
                  placeholder="Qtd"
                  className="h-14 border-input bg-card text-foreground font-mono text-center text-lg focus-visible:ring-1 focus-visible:ring-emerald-600 rounded-none border [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  value={nextQuantity}
                  onChange={(e) => {
                    const v = parseInt(e.target.value, 10);
                    setNextQuantity(isNaN(v) ? 1 : v);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      searchInputRef.current?.focus();
                    }
                  }}
                />
                <span className="absolute -top-1.5 left-2 bg-background px-1 text-[9px] font-mono text-muted-foreground font-bold uppercase tracking-wider">
                  QTD [F3]
                </span>
              </div>

              <div className="flex-1 relative">
                <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  ref={searchInputRef}
                  placeholder="[F2] Passe o código de barras ou pesquise o produto pelo nome..."
                  className="h-14 border-input bg-card text-foreground font-mono text-base pl-12 focus-visible:ring-1 focus-visible:ring-emerald-600 rounded-none border"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={handleSearchInputKeyDown}
                />
                <span className="absolute -top-1.5 left-3 bg-background px-1 text-[9px] font-mono text-muted-foreground font-bold uppercase tracking-wider">
                  PRODUTO [F2]
                </span>
              </div>
            </div>
            <p className="text-[10px] text-muted-foreground font-mono leading-none mt-1.5">
              💡 <strong>Dica:</strong> Pressione <strong>F3</strong> para mudar a quantidade, digite o número e tecle <strong>Enter</strong> para buscar o produto. Também suporta o multiplicador <code>Qtd * Produto</code>.
            </p>

            {/* Search results dropdown table */}
            {search.trim().length > 0 && (
              <div className="absolute left-0 right-0 mt-1 max-h-80 overflow-y-auto border border-border bg-card text-card-foreground shadow-2xl z-50 rounded-none">
                {searchResults.length === 0 ? (
                  <div className="p-4 text-center text-xs font-mono text-muted-foreground">
                    Nenhum produto encontrado.
                  </div>
                ) : (
                  <ScrollArea className="h-full">
                    <table className="w-full text-left font-mono text-xs border-collapse">
                      <thead>
                        <tr className="bg-muted border-b border-border">
                          <th className="p-2 text-muted-foreground">IMAGEM</th>
                          <th className="p-2 text-muted-foreground">CÓDIGO</th>
                          <th className="p-2 text-muted-foreground">PRODUTO</th>
                          <th className="p-2 text-muted-foreground">ESTOQUE</th>
                          <th className="p-2 text-muted-foreground text-right">PREÇO</th>
                          <th className="p-2 text-muted-foreground text-center">AÇÃO</th>
                        </tr>
                      </thead>
                      <tbody>
                        {searchResults.map((p: any, index: number) => {
                          const imgUrl = getProductImageUrl(p);
                          const isActive = index === activeSearchIndex;
                          return (
                            <tr
                              key={p.id}
                              className={`border-b border-border transition-colors text-sm ${
                                isActive
                                  ? "bg-emerald-50 dark:bg-emerald-950/40 font-bold border-l-4 border-l-emerald-600"
                                  : "hover:bg-muted/40"
                              }`}
                            >
                              <td className="p-2 w-12">
                                <div className="h-8 w-8 bg-muted border border-border flex items-center justify-center overflow-hidden">
                                  {imgUrl ? (
                                    <img src={imgUrl} alt={p.name} className="h-full w-full object-cover" />
                                  ) : (
                                    <span className="text-[8px] text-muted-foreground">N/A</span>
                                  )}
                                </div>
                              </td>
                              <td className="p-2 font-bold">{p.id}</td>
                              <td className="p-2 text-foreground font-semibold">{p.name}</td>
                              <td className="p-2">{p.stock} un</td>
                              <td className="p-2 text-right text-emerald-600 dark:text-emerald-400 font-bold">{currency(p.price)}</td>
                              <td className="p-2 text-center">
                                <Button
                                  type="button"
                                  onClick={() => addToCart(p, parsedSearch.quantity)}
                                  size="sm"
                                  className="h-7 bg-emerald-600 hover:bg-emerald-700 text-white rounded-none px-2 text-[10px] cursor-pointer"
                                >
                                  ADICIONAR
                                </Button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </ScrollArea>
                )}
              </div>
            )}
          </form>

          {/* Quick Favorites Bar - Scaled layout */}
          {favorites.length > 0 && (
            <div className="flex items-center gap-3 border-b border-border pb-3">
              <span className="text-xs font-mono font-bold text-muted-foreground shrink-0 uppercase">FAVORITOS:</span>
              <div className="flex gap-2 overflow-x-auto pb-1">
                {favorites.map((p: any) => (
                  <Button
                    key={p.id}
                    onClick={() => addToCart(p, parsedSearch.quantity)}
                    variant="outline"
                    className="h-8 border-border hover:bg-muted text-xs font-mono px-3 py-0 rounded-none cursor-pointer text-foreground"
                  >
                    + {p.name.split(" ")[0]} ({currency(p.price)})
                  </Button>
                ))}
              </div>
            </div>
          )}

          {/* Checkout Table - Current Register Items - Scaled text to text-sm & headers */}
          <div className="flex-1 border border-border bg-card overflow-hidden rounded-none flex flex-col">
            <div className="flex-1 overflow-auto">
              <table className="w-full text-left font-mono border-collapse">
                <thead className="bg-muted text-xs text-muted-foreground sticky top-0 z-10 border-b border-border">
                  <tr>
                    <th className="p-4 w-12 text-center">ITEM</th>
                    <th className="p-4 w-20 text-center">CÓDIGO</th>
                    <th className="p-4">DESCRIÇÃO DO PRODUTO</th>
                    <th className="p-4 text-right w-32">P. UNITÁRIO</th>
                    <th className="p-4 text-center w-28">QUANTIDADE</th>
                    <th className="p-4 text-right w-36">SUBTOTAL</th>
                    <th className="p-4 text-center w-20">AÇÕES</th>
                  </tr>
                </thead>
                <tbody className="text-sm divide-y divide-border">
                  {cart.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-24 text-center text-muted-foreground font-mono uppercase text-sm tracking-wider">
                        [ CAIXA LIVRE - AGUARDANDO PRODUTOS ]
                      </td>
                    </tr>
                  ) : (
                    cart.map((item, index) => (
                      <tr key={item.id} className="hover:bg-muted/10">
                        <td className="p-4 text-center font-bold text-muted-foreground">{index + 1}</td>
                        <td className="p-4 text-center text-muted-foreground">{item.id}</td>
                        <td className="p-4 font-semibold text-foreground text-sm">{item.name}</td>
                        <td className="p-4 text-right text-sm">{currency(item.price)}</td>
                        <td className="p-4 text-center">
                          <div className="inline-flex items-center border border-border bg-background">
                            <button
                              onClick={() => updateQuantity(item.id, -1)}
                              className="h-7 w-7 grid place-items-center text-muted-foreground hover:text-foreground hover:bg-muted"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <input
                              type="number"
                              min="1"
                              className="w-12 h-7 text-center font-bold text-sm bg-transparent border-0 outline-none text-foreground focus:ring-0 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                              value={item.quantity}
                              onChange={(e) => {
                                const val = parseInt(e.target.value, 10);
                                if (!isNaN(val) && val > 0) {
                                  updateQuantityTo(item.id, val);
                                }
                              }}
                            />
                            <button
                              onClick={() => updateQuantity(item.id, 1)}
                              className="h-7 w-7 grid place-items-center text-muted-foreground hover:text-foreground hover:bg-muted"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                        </td>
                        <td className="p-4 text-right font-bold text-base text-emerald-600 dark:text-emerald-400">
                          {currency(item.price * item.quantity)}
                        </td>
                        <td className="p-4 text-center">
                          <button
                            onClick={() => removeFromCart(item.id)}
                            className="text-muted-foreground hover:text-rose-500 transition-colors p-1"
                          >
                            <Trash2 className="h-4.5 w-4.5" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Right Side: Totals Display & Checkout - Scaled sidebar width to w-96 */}
        <aside className="w-96 shrink-0 flex flex-col bg-muted/20 p-5 border-l border-border justify-between">
          <div className="space-y-5">
            {/* Header sidebar */}
            <div className="flex items-center gap-2 border-b border-border pb-2">
              <ShoppingCart className="h-4.5 w-4.5 text-emerald-600 dark:text-emerald-400" />
              <h2 className="text-xs font-bold tracking-wider font-mono">RESUMO DA COMPRA</h2>
            </div>

            {/* Subtotal & Item Count */}
            <div className="space-y-2 border border-border bg-card p-4 font-mono text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>ITENS CADASTRADOS:</span>
                <span className="font-bold text-foreground">{cart.reduce((sum, item) => sum + item.quantity, 0)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>SUBTOTAL:</span>
                <span className="font-bold text-foreground">{currency(total)}</span>
              </div>
            </div>

            {/* Giant Total Screen - Theme Adaptive */}
            <div className="border border-border bg-emerald-50/50 dark:bg-emerald-950/20 p-5 text-center font-mono rounded-none">
              <span className="text-xs text-muted-foreground font-bold tracking-wider block">TOTAL A PAGAR</span>
              <p className="text-4xl font-black text-emerald-600 dark:text-emerald-400 tracking-tight mt-1.5">
                {currency(total)}
              </p>
            </div>

            {/* Customer Inputs - Scaled */}
            <div className="space-y-3 border-t border-border pt-4">
              <div>
                <Label className="text-xs text-muted-foreground font-mono">NOME DO CLIENTE</Label>
                <Input
                  placeholder="Consumidor Final"
                  className="mt-1.5 h-10 text-sm border-input bg-card text-foreground rounded-none"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                />
              </div>
              <div>
                <Label className="text-xs text-muted-foreground font-mono">TELEFONE</Label>
                <Input
                  placeholder="(00) 00000-0000"
                  className="mt-1.5 h-10 text-sm border-input bg-card text-foreground rounded-none font-mono"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
            </div>

            {/* Payment Method Selector */}
            <div className="space-y-2 border-t border-border pt-4">
              <Label className="text-xs text-muted-foreground font-mono">MEIO DE PAGAMENTO [F8]</Label>
              <div className="grid grid-cols-3 gap-1.5 mt-1.5">
                {[
                  { name: "Dinheiro", icon: Coins },
                  { name: "Pix", icon: Landmark },
                  { name: "Cartão", icon: CreditCard },
                ].map((method) => {
                  const Icon = method.icon;
                  const isSelected = paymentMethod === method.name;
                  return (
                    <button
                      key={method.name}
                      type="button"
                      onClick={() => setPaymentMethod(method.name)}
                      className={`flex h-10 flex-col items-center justify-center border text-[10px] font-mono transition-colors rounded-none cursor-pointer ${
                        isSelected
                          ? "border-emerald-600 bg-emerald-100 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-400 font-bold"
                          : "border-border bg-card text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      {method.name.toUpperCase()}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="space-y-3 pt-5 border-t border-border">
            <Button
              onClick={() => setIsConfirmOpen(true)}
              disabled={cart.length === 0}
              className="w-full h-12 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-none text-sm font-mono tracking-wider cursor-pointer"
            >
              PAGAR E FINALIZAR [F9]
            </Button>
            <Button
              onClick={clearCart}
              disabled={cart.length === 0}
              variant="outline"
              className="w-full h-9 border-border text-muted-foreground hover:text-foreground rounded-none text-xs font-mono"
            >
              LIMPAR VENDA
            </Button>
          </div>
        </aside>
      </div>

      {/* Footer shortcut bar - Scaled height to h-12 & text to text-xs */}
      <footer className="h-12 shrink-0 bg-muted border-t border-border flex items-center px-4 justify-between font-mono text-xs text-muted-foreground select-none">
        <div className="flex items-center gap-1.5">
          <Keyboard className="h-4.5 w-4.5 text-zinc-500 mr-1" />
          <span>ATALHOS TECLADO:</span>
        </div>
        <div className="flex gap-5">
          <span><kbd className="bg-card border border-border px-1.5 py-0.5 rounded shadow-sm text-foreground">F2</kbd> Busca</span>
          <span><kbd className="bg-card border border-border px-1.5 py-0.5 rounded shadow-sm text-foreground">F3</kbd> Qtd</span>
          <span><kbd className="bg-card border border-border px-1.5 py-0.5 rounded shadow-sm text-foreground">F8</kbd> Meio Pagto</span>
          <span><kbd className="bg-card border border-border px-1.5 py-0.5 rounded shadow-sm text-foreground">F9</kbd> Finalizar</span>
          <span><kbd className="bg-card border border-border px-1.5 py-0.5 rounded shadow-sm text-foreground">F12</kbd> Turno</span>
          <span><kbd className="bg-card border border-border px-1.5 py-0.5 rounded shadow-sm text-foreground">ESC</kbd> Limpar</span>
        </div>
      </footer>

      {/* Sale confirmation Dialog */}
      <Dialog open={isConfirmOpen} onOpenChange={setIsConfirmOpen}>
        <DialogContent className="border-border bg-card text-foreground rounded-none max-w-sm">
          <DialogHeader className="border-b border-border pb-2">
            <DialogTitle className="text-base font-bold tracking-wider font-mono">FECHAMENTO DA VENDA</DialogTitle>
          </DialogHeader>

          <div className="py-4 space-y-4">
            <div className="flex justify-between items-center text-sm font-mono text-muted-foreground">
              <span>Forma de Recebimento:</span>
              <Badge className="bg-muted text-foreground border border-border rounded-none font-mono text-xs">
                {paymentMethod.toUpperCase()}
              </Badge>
            </div>

            <div className="flex justify-between items-center bg-emerald-50/50 dark:bg-emerald-950/20 border border-border p-4">
              <span className="text-xs font-mono text-muted-foreground font-bold">VALOR A RECEBER:</span>
              <span className="font-mono text-xl font-bold text-emerald-600 dark:text-emerald-400">{currency(total)}</span>
            </div>

            {paymentMethod === "Dinheiro" && (
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground font-mono">VALOR ENTREGUE PELO CLIENTE (R$)</Label>
                <Input
                  type="text"
                  placeholder="0,00"
                  className="h-12 font-mono text-lg border-input bg-background text-foreground rounded-none text-center focus-visible:ring-1 focus-visible:ring-emerald-600"
                  value={amountReceived}
                  onChange={(e) => setAmountReceived(e.target.value)}
                />
                
                {Number(amountReceived.replace(",", ".")) >= total && (
                  <div className="flex justify-between items-center bg-emerald-100 dark:bg-emerald-950/20 border border-emerald-300 dark:border-emerald-900 p-3 text-sm font-mono text-emerald-800 dark:text-emerald-400">
                    <span>TROCO A ENTREGAR:</span>
                    <span className="font-bold">{currency(change)}</span>
                  </div>
                )}
              </div>
            )}
          </div>

          <DialogFooter className="mt-4 flex gap-2">
            <Button
              onClick={() => setIsConfirmOpen(false)}
              variant="outline"
              disabled={isSubmitting}
              className="h-11 border-border hover:bg-muted text-xs rounded-none font-mono"
            >
              [ESC] VOLTAR
            </Button>
            <Button
              onClick={handleCheckout}
              disabled={isSubmitting || (paymentMethod === "Dinheiro" && Number(amountReceived.replace(",", ".")) < total)}
              className="h-11 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-none flex-1 font-mono cursor-pointer"
            >
              {isSubmitting ? "FINALIZANDO..." : "CONFIRMAR VENDA [ENTER]"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
