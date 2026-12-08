import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarDays, ChevronRight, FileText, LogOut, MapPin, ShieldCheck, Users } from "lucide-react";
import { base44 } from "@/api/base44Client";
import StatusBadge from "@/components/StatusBadge";
import { useAuth } from "@/lib/AuthContext";
import { brl, initials, shortDate } from "@/lib/format";

export const Route = createFileRoute("/_authed/perfil")({
  head: () => ({ meta: [{ title: "Meu perfil — Gôndola" }] }),
  component: ProfilePage,
});

function ProfilePage() {
  const { user, logout } = useAuth();
  const canReview = user?.role === "admin" || user?.is_curator === true;

  const { data: captures = [] } = useQuery({
    queryKey: ["my-captures", user?.id],
    enabled: !!user?.id,
    queryFn: async () => {
      const page = await base44.entities.PriceCapture.filter(
        { created_by_id: user.id },
        { sort: "-created_date", limit: 30 },
      );
      return page.items ?? [];
    },
  });

  const approved = captures.filter((item) => item.status === "aprovado").length;
  const pending = captures.filter((item) => item.status === "pendente").length;

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-base font-bold text-primary-foreground">
          {initials(user?.full_name || user?.email)}
        </div>
        <div className="min-w-0">
          <h1 className="truncate font-heading text-[19px] font-bold tracking-tight">
            {user?.full_name || "Minha conta"}
          </h1>
          <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
          <div className="mt-1 flex gap-1.5">
            {user?.role === "admin" ? (
              <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary">
                Admin
              </span>
            ) : null}
            {user?.is_curator ? (
              <span className="rounded-full bg-brand-lime/30 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary">
                Curador
              </span>
            ) : null}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {[
          { value: captures.length, label: "capturas" },
          { value: approved, label: "aprovadas" },
          { value: pending, label: "na fila" },
        ].map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-border/70 bg-card px-3 py-2.5 text-center">
            <p className="num font-heading text-lg font-bold leading-none text-primary">{stat.value}</p>
            <p className="mt-1 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
              {stat.label}
            </p>
          </div>
        ))}
      </div>

      <section>
        <h2 className="mb-2.5 font-heading text-[15px] font-semibold">Minhas capturas</h2>
        <div className="space-y-2">
          {captures.map((capture) => (
            <div
              key={capture.id}
              className="flex items-center gap-3 rounded-2xl border border-border/80 bg-card p-3.5"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate font-heading text-sm font-semibold">{capture.product_name}</p>
                <p className="mt-0.5 flex items-center gap-1 truncate text-[11px] text-muted-foreground">
                  <MapPin className="h-3 w-3 shrink-0" />
                  <span className="truncate">{capture.store_name}</span>
                  <span className="text-border">·</span>
                  <span className="num">{shortDate(capture.created_date)}</span>
                </p>
              </div>
              <div className="shrink-0 text-right">
                <p className="num font-heading text-sm font-bold">{brl(capture.price)}</p>
                <StatusBadge status={capture.status} className="mt-1" />
              </div>
            </div>
          ))}
          {captures.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-card/60 px-4 py-8 text-center">
              <p className="font-heading text-sm font-semibold">Nenhuma captura ainda</p>
              <p className="mx-auto mt-1 max-w-[30ch] text-xs text-muted-foreground">
                Fotografe um preço na gôndola e comece a ajudar a vizinhança.
              </p>
              <Link
                to="/capturar"
                className="mt-3 inline-flex rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground"
              >
                Capturar preço
              </Link>
            </div>
          ) : null}
        </div>
      </section>

      {canReview ? (
        <Link
          to="/validar"
          className="flex items-center justify-between gap-3 rounded-2xl border border-border/80 bg-card p-4"
        >
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-4 w-4 text-primary" />
            <p className="text-[13px] font-semibold">Validar capturas</p>
          </div>
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
        </Link>
      ) : null}

      {user?.role === "admin" ? (
        <section className="space-y-2">
          <h2 className="font-heading text-[15px] font-semibold">Administração</h2>
          {[
            { to: "/admin/folhetos", label: "Folhetos de oferta", icon: FileText },
            { to: "/admin/lojas", label: "Lojas e fornecedores", icon: MapPin },
            { to: "/admin/equipe", label: "Curadores", icon: Users },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className="flex items-center justify-between gap-3 rounded-2xl border border-border/80 bg-card p-4"
              >
                <div className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 text-primary" />
                  <p className="text-[13px] font-semibold">{item.label}</p>
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </Link>
            );
          })}
        </section>
      ) : null}

      <div className="flex items-center gap-1.5 rounded-2xl bg-secondary/60 p-3.5 text-[11px] text-muted-foreground">
        <CalendarDays className="h-3.5 w-3.5" />
        Cada preço aprovado fica no ranking com a data da captura.
      </div>

      <button
        type="button"
        onClick={() => logout()}
        className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-border bg-card text-sm font-semibold text-muted-foreground"
      >
        <LogOut className="h-4 w-4" />
        Sair da conta
      </button>
    </div>
  );
}