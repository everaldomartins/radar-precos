import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { BadgeCheck, Camera } from "lucide-react";
import HomeHero from "@/components/home/HomeHero";
import BetaNotice from "@/components/home/BetaNotice";
import StoreRanking from "@/components/home/StoreRanking";
import ProductRankCard from "@/components/ProductRankCard";
import SectionHeader from "@/components/SectionHeader";
import { getHomeData } from "@/lib/server-fns";
import { productKey } from "@/lib/format";
import { CATEGORY_LABEL } from "@/lib/categories";

export const Route = createFileRoute("/_site/")({
  head: () => ({
    meta: [
      { title: "Gôndola — preços de supermercado da sua vizinhança" },
      {
        name: "description",
        content:
          "Veja onde cada produto está mais barato, com preço e data de captura, e compare supermercados, farmácias e açougues da sua região.",
      },
    ],
  }),
  loader: () => getHomeData(),
  component: Home,
});

function Home() {
  const { products, storeRanking, comparedProducts, totalCaptures, totalStores } =
    Route.useLoaderData();
  const [query, setQuery] = useState("");

  const categories = useMemo(() => {
    const counts = new Map();
    products.forEach((item) => {
      const key = item.category || "outros";
      counts.set(key, (counts.get(key) || 0) + 1);
    });
    return [...counts.entries()].sort((a, b) => b[1] - a[1]);
  }, [products]);

  const filtered = useMemo(() => {
    const key = productKey(query);
    if (!key) return products;
    return products
      .filter(
        (item) =>
          (item.product_key || "").includes(key) || productKey(item.product_name).includes(key),
      )
      .sort((a, b) => a.best_price - b.best_price);
  }, [products, query]);

  return (
    <div className="space-y-6">
      <HomeHero query={query} onQueryChange={setQuery} />

      <BetaNotice />

      <div className="grid grid-cols-3 gap-2">
        {[
          { value: products.length, label: "produtos" },
          { value: totalCaptures, label: "capturas" },
          { value: totalStores, label: "lojas" },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-border/70 bg-card px-3 py-2.5 text-center"
          >
            <p className="num font-heading text-lg font-bold leading-none text-primary">
              {stat.value}
            </p>
            <p className="mt-1 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
              {stat.label}
            </p>
          </div>
        ))}
      </div>

      {categories.length ? (
        <div className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1">
          {categories.map(([key, count]) => (
            <Link
              key={key}
              to="/categoria/$category"
              params={{ category: key }}
              className="shrink-0 rounded-full border border-border bg-card px-3 py-1.5 text-[11px] font-semibold text-muted-foreground transition-colors hover:border-primary/30 hover:text-foreground"
            >
              {CATEGORY_LABEL[key] || "Outros"}
              <span className="num ml-1 text-[10px] text-muted-foreground/70">{count}</span>
            </Link>
          ))}
        </div>
      ) : null}

      <section>
        <SectionHeader
          title={query ? "Resultados da busca" : "Ranking de preços"}
          hint={
            query
              ? `${filtered.length} produto(s) encontrados`
              : "Menor preço validado por produto"
          }
        />
        <div className="space-y-2.5">
          {filtered.map((product, index) => (
            <ProductRankCard
              key={product.product_key}
              product={product}
              isLowest={Boolean(query) && index === 0}
            />
          ))}
          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-card/60 px-4 py-8 text-center">
              <p className="font-heading text-sm font-semibold">
                {products.length === 0 ? "Ainda não há preços validados" : "Nada encontrado por aqui"}
              </p>
              <p className="mx-auto mt-1 max-w-[30ch] text-xs leading-relaxed text-muted-foreground">
                {products.length === 0
                  ? "Fotografe a gôndola e seja a primeira pessoa a compartilhar um preço com a vizinhança."
                  : "Seja a primeira pessoa a capturar esse produto na gôndola."}
              </p>
              <Link
                to="/capturar"
                className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground"
              >
                <Camera className="h-3.5 w-3.5" />
                Capturar preço
              </Link>
            </div>
          ) : null}
        </div>
      </section>

      <StoreRanking stores={storeRanking} total={comparedProducts} />

      <div className="flex items-start gap-2.5 rounded-2xl bg-secondary/70 p-3.5">
        <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
        <p className="text-[11px] leading-relaxed text-muted-foreground">
          Cada captura passa por um curador da comunidade antes de entrar no ranking. Preço e data
          ficam sempre visíveis — nada de oferta inventada.
        </p>
      </div>

      <Link
        to="/capturar"
        className="flex items-center justify-between gap-3 rounded-2xl border border-primary/15 bg-brand-lime/20 p-4 transition-colors hover:bg-brand-lime/30"
      >
        <div>
          <p className="font-heading text-sm font-semibold text-primary">Viu um preço bom?</p>
          <p className="mt-0.5 text-[11px] text-primary/70">
            Fotografe a gôndola e ajude a vizinhança.
          </p>
        </div>
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <Camera className="h-4 w-4" />
        </span>
      </Link>
    </div>
  );
}