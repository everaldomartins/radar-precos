import { CalendarDays, ExternalLink, FileText } from "lucide-react";
import { Image } from "@/components/ui/image";
import { shortDate } from "@/lib/format";
import { STORE_TYPE_LABEL } from "@/lib/labels";
import { isPdf } from "@/lib/files";

export default function FlyerCard({ flyer }) {
  const pdf = isPdf(flyer.file_url);

  return (
    <article className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-[0_1px_2px_rgba(16,32,26,0.04)]">
      <div className="flex items-center justify-between gap-2 border-b border-border/60 bg-secondary/50 px-3.5 py-2.5">
        <div className="min-w-0">
          <p className="truncate font-heading text-sm font-semibold">{flyer.store_name}</p>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            {STORE_TYPE_LABEL[flyer.store_type] || "Loja"}
          </p>
        </div>
        <span className="flex shrink-0 items-center gap-1 rounded-full bg-card px-2 py-1 text-[10px] font-semibold text-primary ring-1 ring-border">
          <CalendarDays className="h-3 w-3" />
          até {shortDate(flyer.valid_until)}
        </span>
      </div>

      {flyer.file_url && !pdf ? (
        <Image
          src={flyer.file_url}
          fittingType="fit"
          className="h-64 w-full bg-secondary/40 object-contain"
        />
      ) : (
        <div className="flex h-32 flex-col items-center justify-center gap-2 bg-secondary/40 text-muted-foreground">
          <FileText className="h-7 w-7" strokeWidth={1.6} />
          <span className="text-[11px] font-medium">
            {pdf ? "Folheto em PDF" : "Folheto sem arquivo"}
          </span>
        </div>
      )}

      <div className="p-3.5">
        <p className="font-heading text-[15px] font-semibold leading-snug">{flyer.title}</p>
        {flyer.file_url ? (
          <a
            href={flyer.file_url}
            target="_blank"
            rel="noreferrer"
            className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1.5 text-[11px] font-semibold text-primary transition-colors hover:bg-primary/15"
          >
            Abrir folheto
            <ExternalLink className="h-3 w-3" />
          </a>
        ) : null}
      </div>
    </article>
  );
}