import { Link } from "@tanstack/react-router";
import { BadgeCheck, ChevronRight, Store } from "lucide-react";
import { brl, shortDate } from "@/lib/format";
import { CATEGORY_LABEL } from "@/lib/categories";
import { unitPrice } from "@/lib/unit-price";
import { cn } from "@/lib/utils";

export default function ProductRankCard({ product, isLowest = false }) {
  const packUnit = unitPrice(product);

  return (
    <Link
      to="/produto/$productKey"
      params={{ productKey: product.product_key }}
      className={cn(
        "group flex items-center gap-3 rounded-2xl border p-3.5 shadow-[0_1px_2px_rgba(16,32,26,0.04)] transition-all active:scale-[0.99] hover:border-primary/25 hover:shadow-[0_6px_20px_rgba(16,32,26,0.07)]",
        isLowest
          ? "border-primary/40 bg-brand-lime/15 ring-1 ring-primary/15"
          : "border-border/80 bg-card",
      )}
    >
      <div className="min-w-0 flex-1">
        <p className="truncate font-heading text-[15px] font-semibold leading-tight">
          {product.product_name}
          {[product.brand, product.item_type, product.unit].filter(Boolean).length ? (
            <span className="ml-1.5 text-[11px] font-medium text-muted-foreground">
              {[product.brand, product.item_type, product.unit].filter(Boolean).join(" · ")}
            </span>
          ) : null}
        </p>
        <p className="mt-1 flex items-center gap-1 truncate text-xs text-muted-foreground">
          <Store className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{product.store_name}</span>
          {product.verified ? (
            <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-primary" aria-label="Loja verificada" />
          ) : null}
          <span className="text-border">·</span>
          <span className="shrink-0">{shortDate(product.captured_date)}</span>
        </p>
        <p className="mt-1.5 text-[11px] font-medium text-muted-foreground">
          <span className="text-primary/80">{CATEGORY_LABEL[product.category] || "Outros"}</span>
          <span className="mx-1 text-border">·</span>
          {product.store_count} {product.store_count === 1 ? "loja comparada" : "lojas comparadas"}
          {product.offer_until ? (
            <span className="text-primary">
              {" "}
              · oferta até {shortDate(product.offer_until)}
            </span>
          ) : null}
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-1.5">
        <div className="text-right">
          {isLowest ? (
            <span className="mb-0.5 inline-block rounded-full bg-brand-lime/25 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-primary">
              menor preço
            </span>
          ) : null}
          <p className="num font-heading text-[19px] font-bold leading-none text-primary">
            {brl(product.best_price)}
            {packUnit ? <span className="ml-0.5 text-[11px] font-semibold">/un</span> : null}
          </p>
          {packUnit ? (
            <p className="num mt-1 text-[10px] font-semibold text-muted-foreground">
              pack {brl(product.pack_price)} · {packUnit.quantity} un
            </p>
          ) : null}
        </div>
        <ChevronRight className="h-4 w-4 text-muted-foreground/60 transition-transform group-hover:translate-x-0.5" />
      </div>
    </Link>
  );
}