import { MapPin, Megaphone } from "lucide-react";
import { brl, shortDate } from "@/lib/format";

export default function SponsoredOfferCard({ offer }) {
  const address = [offer.address, offer.location].filter(Boolean).join(" · ");

  return (
    <div className="rounded-2xl border border-primary/20 bg-brand-lime/10 p-3.5">
      <div className="flex items-center gap-1.5">
        <Megaphone className="h-3 w-3 text-primary" />
        <span className="text-[9px] font-bold uppercase tracking-[0.15em] text-primary">
          Patrocinado
        </span>
      </div>
      <div className="mt-1.5 flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <p className="truncate font-heading text-sm font-semibold">{offer.store_name}</p>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            Capturado em <span className="num">{shortDate(offer.captured_date)}</span>
          </p>
          {address && (
            <p className="mt-1 flex items-center gap-1 text-[11px] text-muted-foreground">
              <MapPin className="h-3 w-3 shrink-0" />
              <span className="truncate">{address}</span>
            </p>
          )}
          {offer.offer_until && (
            <p className="mt-1 text-[11px] font-semibold text-primary">
              Oferta até <span className="num">{shortDate(offer.offer_until)}</span>
            </p>
          )}
        </div>
        <p className="num shrink-0 font-heading text-[17px] font-bold text-primary">
          {brl(offer.price)}
        </p>
      </div>
    </div>
  );
}