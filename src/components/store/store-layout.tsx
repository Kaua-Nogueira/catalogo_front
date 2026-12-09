import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, Search, ShoppingBag, X, Sun, Moon, Shield, MonitorSmartphone, Sparkles } from "lucide-react";
import { useState, type ReactNode, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { CartDrawer } from "@/components/store/cart-drawer";
import { Footer } from "@/components/store/footer";
import { useCart } from "@/stores/cart";
import { useStoreConfig, useCategories } from "@/hooks/useStoreData";
import { cn } from "@/lib/utils";
import { useTheme } from "@/stores/theme";

export function StoreLayout({ children }: { children: ReactNode }) {
  const { theme, toggle } = useTheme();
  const { count, setOpen } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { data: config } = useStoreConfig();
  const { data: categories = [] } = useCategories();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const handleSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const q = formData.get("q") as string;
    navigate({
      to: "/produtos",
      search: { q: q?.trim() || undefined } as any,
    });
    setMobileOpen(false);
  };

  const nav = [
    { to: "/", label: "Início" },
    { to: "/produtos", label: "Produtos" },
    { to: "/pedidos", label: "Meus Pedidos" },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="glass sticky top-0 z-40 border-b border-border/60">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-primary-foreground shadow-soft">
              <ShoppingBag className="h-4 w-4" />
            </div>
            <span className="hidden text-sm font-semibold tracking-tight sm:inline">
              {config?.name || "Nimbus Store"}
            </span>
          </Link>

          <nav className="ml-4 hidden items-center gap-1 md:flex">
            {nav.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
                  pathname === n.to && "bg-accent text-foreground",
                )}
              >
                {n.label}
              </Link>
            ))}
          </nav>

          <form onSubmit={handleSearch} className="relative ml-auto hidden max-w-sm flex-1 md:block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input name="q" placeholder="Buscar produtos..." className="h-10 rounded-xl pl-9" />
          </form>

          <div className="ml-auto flex items-center gap-1.5">
            <div className="hidden md:flex items-center gap-2 mr-2">
              <Button asChild variant="outline" size="sm" className="h-9 rounded-lg border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500 hover:text-white">
                <Link to="/landing">
                  <Sparkles className="mr-1.5 h-4 w-4" />
                  Conheça o SaaS
                </Link>
              </Button>
              <Button asChild variant="outline" size="sm" className="h-9 rounded-lg border-border/60">
                <Link to="/pdv">
                  <MonitorSmartphone className="mr-1.5 h-4 w-4 text-muted-foreground" />
                  PDV
                </Link>
              </Button>
              <Button asChild variant="outline" size="sm" className="h-9 rounded-lg border-border/60">
                <Link to="/admin">
                  <Shield className="mr-1.5 h-4 w-4 text-muted-foreground" />
                  Admin
                </Link>
              </Button>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="relative rounded-xl"
              onClick={() => setOpen(true)}
              aria-label="Abrir carrinho"
            >
              <ShoppingBag className="h-5 w-5" />
              <AnimatePresence>
                {count > 0 && (
                  <motion.span
                    key={count}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-primary px-1 text-[11px] font-bold text-primary-foreground shadow-sm"
                  >
                    {count}
                  </motion.span>
                )}
              </AnimatePresence>
            </Button>

            <Button
              variant="ghost"
              size="icon"
              className="rounded-xl"
              onClick={toggle}
              aria-label="Alternar tema"
            >
              {theme === "dark" ? <Sun className="h-5 w-5 text-amber-500" /> : <Moon className="h-5 w-5" />}
            </Button>

            <Button
              variant="ghost"
              size="icon"
              className="rounded-xl md:hidden"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden border-t border-border/60 bg-background md:hidden"
            >
              <div className="space-y-3 px-4 py-4">
                <form onSubmit={handleSearch} className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input name="q" placeholder="Buscar produtos..." className="h-10 rounded-xl pl-9" />
                </form>
                <div className="flex flex-col">
                  {nav.map((n) => (
                    <Link
                      key={n.to}
                      to={n.to}
                      onClick={() => setMobileOpen(false)}
                      className="rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-accent hover:text-foreground"
                    >
                      {n.label}
                    </Link>
                  ))}
                </div>
                <div className="border-t border-border/60 pt-3">
                  <p className="mb-2 px-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Sistema
                  </p>
                  <div className="grid grid-cols-2 gap-2 px-3 pb-3">
                    <Button asChild variant="outline" className="w-full justify-start rounded-xl">
                      <Link to="/pdv" onClick={() => setMobileOpen(false)}>
                        <MonitorSmartphone className="mr-2 h-4 w-4" />
                        PDV
                      </Link>
                    </Button>
                    <Button asChild variant="outline" className="w-full justify-start rounded-xl">
                      <Link to="/admin" onClick={() => setMobileOpen(false)}>
                        <Shield className="mr-2 h-4 w-4" />
                        Admin
                      </Link>
                    </Button>
                  </div>
                </div>

                <div className="border-t border-border/60 pt-3">
                  <p className="mb-2 px-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Categorias
                  </p>
                  <div className="grid grid-cols-2 gap-1 px-3 pb-2">
                    {categories.map((c: any) => (
                      <button
                        key={c.id}
                        onClick={() => {
                          setMobileOpen(false);
                          navigate({ to: "/produtos", search: { cat: c.id } as any });
                        }}
                        className="rounded-lg px-3 py-2 text-left text-sm text-muted-foreground hover:bg-accent hover:text-foreground"
                      >
                        {c.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main className="flex-1">{children}</main>
      <Footer />
      <CartDrawer />
    </div>
  );
}
