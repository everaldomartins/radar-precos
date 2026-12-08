import { useState } from "react";
import { Check, CheckSquare, Loader2, Square, X } from "lucide-react";

export default function BatchBar({ total, selectedCount, allSelected, onToggleAll, onApprove, onReject, busy }) {
  const [rejecting, setRejecting] = useState(false);
  const [note, setNote] = useState("");

  return (
    <div className="sticky top-2 z-10 rounded-2xl border border-border/80 bg-card/95 p-2.5 shadow-[0_4px_16px_rgba(16,32,26,0.06)] backdrop-blur">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onToggleAll}
          className="inline-flex items-center gap-1.5 rounded-lg px-1.5 py-1 text-[11px] font-semibold text-foreground transition-colors hover:bg-secondary"
        >
          {allSelected ? (
            <CheckSquare className="h-3.5 w-3.5 text-primary" />
          ) : (
            <Square className="h-3.5 w-3.5 text-muted-foreground" />
          )}
          {allSelected ? "Limpar seleção" : "Selecionar todas"}
        </button>
        <p className="num text-[11px] font-semibold text-muted-foreground">
          {selectedCount} de {total} selecionadas
        </p>
      </div>

      {selectedCount > 0 ? (
        rejecting ? (
          <div className="mt-2 space-y-2 border-t border-border/60 pt-2">
            <input
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="Motivo da rejeição (opcional)"
              className="h-10 w-full rounded-lg border border-border bg-card px-3 text-xs outline-none focus:border-primary/40"
            />
            <div className="flex gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => onReject(note)}
                className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg bg-destructive text-xs font-semibold text-destructive-foreground disabled:opacity-50"
              >
                {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <X className="h-3.5 w-3.5" />}
                Rejeitar {selectedCount}
              </button>
              <button
                type="button"
                onClick={() => setRejecting(false)}
                className="h-10 flex-1 rounded-lg border border-border bg-card text-xs font-semibold"
              >
                Cancelar
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-2 grid grid-cols-2 gap-2 border-t border-border/60 pt-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => onApprove()}
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-primary text-xs font-semibold text-primary-foreground disabled:opacity-50"
            >
              {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
              Aprovar {selectedCount}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => setRejecting(true)}
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-border bg-card text-xs font-semibold text-destructive disabled:opacity-50"
            >
              <X className="h-3.5 w-3.5" />
              Rejeitar {selectedCount}
            </button>
          </div>
        )
      ) : null}
    </div>
  );
}