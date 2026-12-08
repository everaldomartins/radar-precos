import { ShieldAlert } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";

export default function AccessGate({ need = "admin", children }) {
  const { user, isLoadingAuth, navigateToLogin } = useAuth();

  if (isLoadingAuth) {
    return <p className="py-10 text-center text-sm text-muted-foreground">Carregando…</p>;
  }

  if (!user) {
    return (
      <div className="rounded-2xl border border-border/80 bg-card p-5 text-center">
        <p className="font-heading text-sm font-semibold">Entre para continuar</p>
        <button
          type="button"
          onClick={() => navigateToLogin()}
          className="mt-3 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground"
        >
          Entrar
        </button>
      </div>
    );
  }

  const allowed = need === "admin" ? user.role === "admin" : user.role === "admin" || user.is_curator === true;

  if (!allowed) {
    return (
      <div className="rounded-2xl border border-border/80 bg-card p-6 text-center">
        <ShieldAlert className="mx-auto h-6 w-6 text-muted-foreground/70" />
        <p className="mt-2 font-heading text-sm font-semibold">Área restrita</p>
        <p className="mx-auto mt-1 max-w-[30ch] text-xs leading-relaxed text-muted-foreground">
          {need === "admin"
            ? "Somente o administrador do app pode publicar folhetos e gerenciar lojas."
            : "Somente curadores e administradores podem validar as capturas enviadas."}
        </p>
      </div>
    );
  }

  return children;
}