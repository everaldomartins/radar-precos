import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import AccessGate from "@/components/AccessGate";
import BatchBar from "@/components/validate/BatchBar";
import PendingCaptureCard from "@/components/validate/PendingCaptureCard";
import { listPendingCaptures, reviewCapture, reviewCaptures } from "@/lib/server-fns";

export const Route = createFileRoute("/_authed/validar")({
  head: () => ({ meta: [{ title: "Validar capturas — Gôndola" }] }),
  component: ValidatePage,
});

function ValidatePage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-heading text-[22px] font-bold tracking-tight">Fila de validação</h1>
        <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
          Confira o produto, a loja e o preço na foto antes de aprovar. Só capturas aprovadas entram
          no ranking.
        </p>
      </div>
      <AccessGate need="reviewer">
        <Queue />
      </AccessGate>
    </div>
  );
}

function Queue() {
  const list = useServerFn(listPendingCaptures);
  const review = useServerFn(reviewCapture);

  const { data: pending = [], isLoading, refetch } = useQuery({
    queryKey: ["pending-captures"],
    queryFn: () => list(),
    retry: false,
  });

  const mutation = useMutation({
    mutationFn: (payload) => review({ data: payload }),
    onSuccess: (_result, variables) => {
      toast.success(
        variables.decision === "aprovado" ? "Captura aprovada e publicada." : "Captura rejeitada.",
      );
      refetch();
    },
    onError: (error) => toast.error(error?.message || "Não foi possível validar agora."),
  });

  const reviewMany = useServerFn(reviewCaptures);
  const [selected, setSelected] = useState([]);

  const batch = useMutation({
    mutationFn: (payload) => reviewMany({ data: payload }),
    onSuccess: (result, variables) => {
      toast.success(
        variables.decision === "aprovado"
          ? `${result.updated} capturas aprovadas e publicadas.`
          : `${result.updated} capturas rejeitadas.`,
      );
      setSelected([]);
      refetch();
    },
    onError: (error) => toast.error(error?.message || "Não foi possível validar o lote agora."),
  });

  const toggle = (id) =>
    setSelected((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );

  if (isLoading) {
    return (
      <p className="flex items-center justify-center gap-2 py-10 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" />
        Carregando fila…
      </p>
    );
  }

  if (!pending.length) {
    return (
      <div className="rounded-2xl border border-border/80 bg-card px-4 py-10 text-center">
        <CheckCircle2 className="mx-auto h-7 w-7 text-primary" />
        <p className="mt-2 font-heading text-sm font-semibold">Fila vazia</p>
        <p className="mx-auto mt-1 max-w-[30ch] text-xs leading-relaxed text-muted-foreground">
          Todas as capturas enviadas já foram revisadas.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
        {pending.length} aguardando revisão
      </p>
      <BatchBar
        total={pending.length}
        selectedCount={selected.length}
        allSelected={selected.length === pending.length}
        onToggleAll={() =>
          setSelected(selected.length === pending.length ? [] : pending.map((capture) => capture.id))
        }
        onApprove={() => batch.mutate({ ids: selected, decision: "aprovado" })}
        onReject={(note) => batch.mutate({ ids: selected, decision: "rejeitado", note })}
        busy={batch.isPending}
      />
      {pending.map((capture) => (
        <PendingCaptureCard
          key={capture.id}
          capture={capture}
          busy={mutation.isPending || batch.isPending}
          selected={selected.includes(capture.id)}
          onToggle={toggle}
          onDecide={(id, decision, note) => mutation.mutate({ id, decision, note })}
        />
      ))}
    </div>
  );
}