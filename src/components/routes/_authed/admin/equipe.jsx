import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import AccessGate from "@/components/AccessGate";
import { setCurator } from "@/lib/server-fns";
import { initials } from "@/lib/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authed/admin/equipe")({
  head: () => ({ meta: [{ title: "Curadores — Gôndola" }] }),
  component: TeamAdminPage,
});

function TeamAdminPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-heading text-[22px] font-bold tracking-tight">Curadores</h1>
        <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
          Curadores revisam as capturas enviadas pela comunidade antes de publicá-las no ranking.
        </p>
      </div>
      <AccessGate need="admin">
        <TeamAdmin />
      </AccessGate>
    </div>
  );
}

function TeamAdmin() {
  const queryClient = useQueryClient();
  const updateCurator = useServerFn(setCurator);

  const { data: users = [], isLoading } = useQuery({
    queryKey: ["app-users"],
    queryFn: () => base44.entities.User.list(),
  });

  const mutation = useMutation({
    mutationFn: (payload) => updateCurator({ data: payload }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["app-users"] });
      toast.success("Permissão atualizada.");
    },
    onError: (error) => toast.error(error?.message || "Não foi possível atualizar."),
  });

  if (isLoading) {
    return <p className="py-8 text-center text-sm text-muted-foreground">Carregando pessoas…</p>;
  }

  return (
    <div className="space-y-2">
      {users.map((person) => (
        <div
          key={person.id}
          className="flex items-center gap-3 rounded-2xl border border-border/80 bg-card p-3.5"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-[11px] font-bold text-primary">
            {initials(person.full_name || person.email)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate font-heading text-sm font-semibold">
              {person.full_name || person.email}
            </p>
            <p className="truncate text-[11px] text-muted-foreground">
              {person.email}
              {person.role === "admin" ? " · admin" : ""}
            </p>
          </div>
          <button
            type="button"
            disabled={mutation.isPending}
            onClick={() => mutation.mutate({ user_id: person.id, is_curator: !person.is_curator })}
            className={cn(
              "inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider transition-colors disabled:opacity-50",
              person.is_curator
                ? "bg-brand-lime/30 text-primary"
                : "bg-muted text-muted-foreground",
            )}
          >
            <ShieldCheck className="h-3 w-3" />
            {person.is_curator ? "curador" : "tornar curador"}
          </button>
        </div>
      ))}
      {users.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border bg-card/60 px-4 py-8 text-center text-xs text-muted-foreground">
          Nenhuma pessoa cadastrada ainda.
        </p>
      ) : null}
    </div>
  );
}