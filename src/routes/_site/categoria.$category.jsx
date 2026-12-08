import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, Camera, Store } from "lucide-react";
import ProductRankCard from "@/components/ProductRankCard";
import { getCategoryRanking } from "@/lib/server-fns";
import { CATEGORY_LABEL, SUBCATEGORY_LABEL } from "@/lib/categories";
import { brl, shortDate } from "@/lib/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_site/categoria/$category")({
  head: ({ loaderData }) => {
    const label = loaderData ? CATEGORY_LABEL[loaderData.category] || "Categoria" : "Categoria";
    return {
      meta: [
        { title: `${label} — comparação de preços | Gôndola` },
        {
          name: "description",
          content: loaderData
            ? `Compare ${loaderData.products.length} produtos de ${label} pelo menor preço, com loja e data de cada captura.`
            : "Comparação de preços por categoria.",
        },
      ],
    };
  },
  validateSearch: (search) => ({ sub: search.sub || undefined }),
  loaderDeps: ({ search }) => ({ sub: search.sub }),
  loader: async ({ params, deps }) => {
    const data = await getCategoryRanking({
      data: { category: params.category, subcategory: deps.sub || undefined },
    });
    if (!data) throw notFound();
    return data;
  },
  component: CategoryPage,
});

function CategoryPage() {
  const data = Route.useLoaderData();
  const search = Route.useSearch();
  const label = CATEGORY_LABEL[data.category] || "Categoria";
  const subLabel = data.subcategory
    ? SUBCATEGORY_LABEL[data.category]?.[data.subcategory] || data.subcategory
    : "";
  const best = data.products[0];

  return (
    <div className="space-y-4">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Ranking
      </Link>

      <div>
        <h1 className="font-heading text-[23px] font-bold leading-tight tracking-tight">
          {subLabel || label}
        </h1>
        <p className="mt-1 text-[13px] text-muted-foreground">
          {subLabel ? `${label} · ` : ""}
          {data.products.length} {data.products.length === 1 ? "produto" : "produtos"}
          <span className="mx-1.5 text-border">|</span>
          {data.storeCount} {data.storeCount === 1 ? "loja" : "lojas"}
          <span className="mx-1.5 text-border">|</span>
          {data.captures} {data.captures === 1 ? "captura validada" : "capturas validadas"}
        </p>
      </div>

      {data.subcategories.length ? (
        <div className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1">
          <Link
            to="/categoria/$category"
            params={{ category: data.category }}
            search={{ sub: undefined }}
            className={cn(
              "shrink-0 rounded-full border px-3 py-1.5 text-[11px] font-semibold transition-colors",
              !search.sub
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-muted-foreground hover:text-foreground",
            )}
          >
            Tudo em {label.toLowerCase()}
          </Link>
          {data.subcategories.map((item) => (
            <Link
              key={item.key}
              to="/categoria/$category"
              params={{ category: data.category }}
              search={{ sub: item.key }}
              className={cn(
                "shrink-0 rounded-full border px-3 py-1.5 text-[11px] font-semibold transition-colors",
                search.sub === item.key
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:text-foreground",
              )}
            >
              {item.label}
              <span className="num ml-1 text-[10px] opacity-70">{item.count}</span>
            </Link>
          ))}
        </div>
      ) : null}

      <div className="relative overflow-hidden rounded-[22px] bg-primary p-5 text-primary-foreground shadow-[0_10px_30px_-12px_rgba(11,60,44,0.55)]">
        <div className="pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full bg-brand-lime/25 blur-2xl" />
        <p className="relative text-[10px] font-bold uppercase tracking-[0.2em] text-brand-lime">
          {subLabel ? `Menor preço em ${subLabel.toLowerCase()}` : "Menor preço da categoria"}
        </p>
        <p className="num relative mt-1.5 font-heading text-[34px] font-bold leading-none">
          {brl(best.best_price)}
          {best.pack_price ? <span className="ml-1 text-[14px] font-semibold">/un</span> : null}
        </p>
        {best.pack_price ? (
          <p className="num relative mt-1 text-[11px] font-semibold text-brand-lime">
            pack {brl(best.pack_price)} · {best.pack_quantity} un
          </p>
        ) : null}
        <p className="relative mt-2 font-heading text-[13px] font-semibold">{best.product_name}</p>
        <p className="relative mt-1 flex flex-wrap items-center gap-1.5 text-[12px] text-primary-foreground/80">
          <Store className="h-3.5 w-3.5" />
          {best.store_name}
          <span className="text-primary-foreground/40">·</span>
          <span className="num">{shortDate(best.captured_date)}</span>
          {best.unit ? (
            <>
              <span className="text-primary-foreground/40">·</span>
              <span>{best.unit}</span>
            </>
          ) : null}
        </p>
        <Link
          to="/produto/$productKey"
          params={{ productKey: best.product_key }}
          className="relative mt-3 inline-flex items-center gap-1 rounded-full bg-brand-lime/20 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-brand-lime"
        >
          Comparar por loja
        </Link>
      </div>

      <section>
        <h2 className="mb-2.5 font-heading text-[15px] font-semibold">
          Todos os produtos
          <span className="ml-1.5 text-xs font-medium text-muted-foreground">
            do mais barato ao mais caro
          </span>
        </h2>
        <div className="space-y-2.5">
          {data.products.map((product) => (
            <ProductRankCard key={product.product_key} product={product} />
          ))}
        </div>
      </section>

      <Link
        to="/capturar"
        className="flex items-center justify-between gap-3 rounded-2xl border border-primary/15 bg-brand-lime/20 p-4 transition-colors hover:bg-brand-lime/30"
      >
        <div>
          <p className="font-heading text-sm font-semibold text-primary">
            Faltou algum produto de {label.toLowerCase()}?
          </p>
          <p className="mt-0.5 text-[11px] text-primary/70">
            Fotografe a gôndola e complete a comparação.
          </p>
        </div>
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <Camera className="h-4 w-4" />
        </span>
      </Link>
    </div>
  );
}