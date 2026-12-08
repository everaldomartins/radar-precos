import { Link } from "@tanstack/react-router";
import { BadgeCheck, ChevronRight, MapPin } from "lucide-react";
import SectionHeader from "@/components/SectionHeader";
import { cn } from "@/lib/utils";

export default function StoreRanking({ stores = [], total = 0 }) {
  if (!stores.length) return null;

  return (
    <section>
      <SectionHeader
        title="Lojas com os menores preços"
        hint={`${total} ${total === 1 ? "produto comparado" : "produtos comparados"}`}
      />
      <div className="space-y-2">
        {stores.map((store, index) => (
          <Link
            key={store.store_id}
            to="/loja/$storeId"
            params={{ storeId: store.store_id }}
            className="group flex items-center gap-3 rounded-2xl border border-border/80 bg-card p-3.5 shadow-[0_1px_2px_rgba(16,32,26,0.04)] transition-all hover:border-primary/25 hover:shadow-[0_6px_20px_rgba(16,32,26,0.07)]"
          >
            <span
              className={cn(
                "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[12px] font-bold",
                index === 0
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-muted-foreground",
              )}
            >
              {index + 1}
            </span>
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-1 truncate font-heading text-sm font-semibold">
                <span className="truncate">{store.store_name}</span>
                {store.verified ? (
                  <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-primary" aria-label="Loja verificada" />
                ) : null}
              </p>
              <p className="mt-0.5 flex items-center gap-1 truncate text-[11px] text-muted-foreground">
                <span className="shrink-0">
                  {store.wins} {store.wins === 1 ? "produto mais barato" : "produtos mais baratos"}
                </span>
                {store.location ? (
                  <>
                    <span className="text-border">·</span>
                    <MapPin className="h-3 w-3 shrink-0" />
                    <span className="truncate">{store.location}</span>
                  </>
                ) : null}
              </p>
            </div>
            <span className="num shrink-0 rounded-full bg-brand-lime/25 px-2 py-0.5 text-[10px] font-bold text-primary">
              {store.wins}×
            </span>
            <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground/60 transition-transform group-hover:translate-x-0.5" />
          </Link>
        ))}
      </div>
    </section>
  );
}