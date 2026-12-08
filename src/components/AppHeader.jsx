import { Link } from "@tanstack/react-router";
import { Store } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { initials } from "@/lib/format";

export default function AppHeader() {
  const { user, isAuthenticated, isLoadingAuth } = useAuth();

  return (
    <header className="sticky top-0 z-30 border-b border-border/60 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-xl items-center justify-between gap-2 px-4">
        <Link to="/" className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <Store className="h-4 w-4" strokeWidth={2.2} />
          </span>
          <span className="font-heading text-[15px] font-bold tracking-tight">
            Gôndola<span className="text-primary">.</span>
          </span>
          <span className="rounded-full border border-primary/25 bg-brand-lime/25 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-primary">
            Beta
          </span>
        </Link>

        <div className="flex items-center gap-2">
          <Link
            to="/planos"
            className="rounded-full border border-border px-2.5 py-1 text-[11px] font-semibold text-muted-foreground transition-colors hover:border-primary/30 hover:text-foreground"
          >
            Para lojas
          </Link>
          {isLoadingAuth ? (
            <div className="h-8 w-8 animate-pulse rounded-full bg-muted" />
          ) : isAuthenticated ? (
            <Link
              to="/perfil"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-[11px] font-bold text-primary ring-1 ring-primary/15"
            >
              {initials(user?.full_name || user?.email)}
            </Link>
          ) : (
            <Link
              to="/login"
              className="rounded-full bg-primary px-3.5 py-1.5 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90"
            >
              Entrar
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}