import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Check, CheckSquare, ImageIcon, MapPin, Square, X } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";
import { brl, shortDate } from "@/lib/format";
import { CATEGORY_LABEL } from "@/lib/categories";
import { cn } from "@/lib/utils";

export default function PendingCaptureCard({ capture, onDecide, busy, selected, onToggle }) {
  const [rejecting, setRejecting] = useState(false);
  const [note, setNote] = useState("");

  const { data: signedUrl } = useQuery({
    queryKey: ["signed", capture.photo_uri],
    enabled: !!capture.photo_uri,
    staleTime: 240000,
    queryFn: async () => {
      const { signed_url } = await base44.integrations.Core.CreateFileSignedUrl({
        file_uri: capture.photo_uri,
      });
      return signed_url;
    },
  });

  return (
    <article
      className={cn(
        "overflow-hidden rounded-2xl border bg-card transition-colors",
        selected ? "border-primary/40 bg-brand-lime/5" : "border-border/80",
      )}
    >
      <div className="flex items-start gap-3 p-3.5">
        {onToggle ? (
          <button
            type="button"
            onClick={() => onToggle(capture.id)}
            aria-pressed={selected}
            aria-label={selected ? "Desmarcar captura" : "Marcar captura"}
            className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-border bg-card"
          >
            {selected ? (
              <CheckSquare className="h-4 w-4 text-primary" />
            ) : (
              <Square className="h-4 w-4 text-muted-foreground/60" />
            )}
          </button>
        ) : null}
        <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-secondary">
          {signedUrl ? (
            <Image
              src={signedUrl}
              fittingType="fill"
              className="h-16 w-16 object-cover"
              alt={`Foto da gôndola de ${capture.product_name}`}
            />
          ) : (
            <ImageIcon className="h-5 w-5 text-muted-foreground/60" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-heading text-[15px] font-semibold leading-tight">
            {capture.product_name}
          </p>
          <p className="mt-0.5 truncate text-xs text-muted-foreground">
            {capture.store_name}
            {capture.category ? ` · ${CATEGORY_LABEL[capture.category] || "Outros"}` : ""}
            {capture.brand ? ` · ${capture.brand}` : ""}
            {capture.item_type ? ` · ${capture.item_type}` : ""}
            {capture.unit ? ` · ${capture.unit}` : ""}
            {capture.packaging === "pack"
              ? ` · pack de ${capture.pack_quantity || "?"} un`
              : ""}
          </p>
          <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-muted-foreground">
            <span className="num font-semibold text-foreground">{brl(capture.price)}</span>
            <span className="text-border">|</span>
            <span>{capture.submitted_by_name || "Comunidade"}</span>
            <span className="text-border">|</span>
            <span className="num">{shortDate(capture.created_date)}</span>
          </p>
          {capture.offer_until ? (
            <p className="mt-1 text-[11px] font-semibold text-primary">
              Oferta até <span className="num">{shortDate(capture.offer_until)}</span>
            </p>
          ) : null}
          {capture.notes ? (
            <p className="mt-1 flex items-start gap-1 text-[11px] italic text-muted-foreground">
              <MapPin className="mt-0.5 h-3 w-3 shrink-0" />
              {capture.notes}
            </p>
          ) : null}
        </div>
      </div>

      {rejecting ? (
        <div className="space-y-2 border-t border-border/60 bg-secondary/40 p-3">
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
              onClick={() => onDecide(capture.id, "rejeitado", note)}
              className="h-10 flex-1 rounded-lg bg-destructive text-xs font-semibold text-destructive-foreground disabled:opacity-50"
            >
              Confirmar rejeição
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
        <div className="grid grid-cols-2 gap-2 border-t border-border/60 p-3">
          <button
            type="button"
            disabled={busy}
            onClick={() => onDecide(capture.id, "aprovado", "")}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-primary text-xs font-semibold text-primary-foreground disabled:opacity-50"
          >
            <Check className="h-3.5 w-3.5" />
            Aprovar
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => setRejecting(true)}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-border bg-card text-xs font-semibold text-destructive disabled:opacity-50"
          >
            <X className="h-3.5 w-3.5" />
            Rejeitar
          </button>
        </div>
      )}
    </article>
  );
}