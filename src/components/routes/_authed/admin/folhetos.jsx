import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import AccessGate from "@/components/AccessGate";
import FlyerForm from "@/components/admin/FlyerForm";
import { shortDate } from "@/lib/format";
import { STORE_TYPE_LABEL } from "@/lib/labels";

export const Route = createFileRoute("/_authed/admin/folhetos")({
  head: () => ({ meta: [{ title: "Folhetos — Gôndola" }] }),
  component: FlyersAdminPage,
});

function FlyersAdminPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-heading text-[22px] font-bold tracking-tight">Folhetos de oferta</h1>
        <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
          Cadastre o folheto recebido do fornecedor com a validade. Ele aparece no feed enquanto
          estiver válido.
        </p>
      </div>
      <AccessGate need="admin">
        <FlyersAdmin />
      </AccessGate>
    </div>
  );
}

function FlyersAdmin() {
  const queryClient = useQueryClient();

  const { data: stores = [] } = useQuery({
    queryKey: ["stores", "all"],
    queryFn: async () => {
      const page = await base44.entities.Store.filter({}, { sort: "name", limit: 200 });
      return page.items ?? [];
    },
  });

  const { data: flyers = [] } = useQuery({
    queryKey: ["flyers"],
    queryFn: async () => {
      const page = await base44.entities.Flyer.filter({}, { sort: "-created_date", limit: 60 });
      return page.items ?? [];
    },
  });

  const toggleActive = async (flyer) => {
    try {
      await base44.entities.Flyer.update(flyer.id, { active: !flyer.active });
      queryClient.invalidateQueries({ queryKey: ["flyers"] });
    } catch (err) {
      toast.error(err?.message || "Não foi possível alterar o folheto.");
    }
  };

  const remove = async (flyer) => {
    try {
      await base44.entities.Flyer.delete(flyer.id);
      queryClient.invalidateQueries({ queryKey: ["flyers"] });
      toast.success("Folheto removido.");
    } catch (err) {
      toast.error(err?.message || "Não foi possível remover o folheto.");
    }
  };

  return (
    <div className="space-y-5">
      <FlyerForm stores={stores} />

      <section>
        <h2 className="mb-2.5 font-heading text-[15px] font-semibold">Folhetos cadastrados</h2>
        <div className="space-y-2">
          {flyers.map((flyer) => (
            <div
              key={flyer.id}
              className="flex items-center gap-3 rounded-2xl border border-border/80 bg-card p-3.5"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate font-heading text-sm font-semibold">{flyer.title}</p>
                <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                  {flyer.store_name} · {STORE_TYPE_LABEL[flyer.store_type] || "Loja"} · até{" "}
                  <span className="num">{shortDate(flyer.valid_until)}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => toggleActive(flyer)}
                className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${
                  flyer.active ? "bg-brand-lime/30 text-primary" : "bg-muted text-muted-foreground"
                }`}
              >
                {flyer.active ? "ativo" : "oculto"}
              </button>
              <button
                type="button"
                onClick={() => remove(flyer)}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                aria-label="Remover folheto"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
          {flyers.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-border bg-card/60 px-4 py-8 text-center text-xs text-muted-foreground">
              Nenhum folheto cadastrado ainda.
            </p>
          ) : null}
        </div>
      </section>
    </div>
  );
}