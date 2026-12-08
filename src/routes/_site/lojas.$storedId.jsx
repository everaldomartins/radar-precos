import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { BadgeCheck, ChevronLeft, MapPin, Store } from "lucide-react";
import { brl, shortDate } from "@/lib/format";
import { CATEGORY_LABEL } from "@/lib/categories";
import { STORE_TYPE_LABEL } from "@/lib/labels";
import { getStorePage } from "@/lib/server-fns";

export const Route = createFileRoute("/_site/lojas/$storedId")({
  loader: async ({ params }) => {
    const data = await getStorePage({ data: { storeId: params.storeId } });
    if (!data) throw notFound();
    return data;
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.store?.name ?? "Loja"} — preços comparados` },
      {
        name: "description",
        content: `Preços validados pela comunidade em ${loaderData?.store?.name ?? "uma loja"} da vizinhança.`,
      },
    ],
  }),
  component: StorePage,
});

function StorePage() {
  const { store, products, captures } = Route.useLoaderData();
  const location = [store.neighborhood, store.city].filter(Boolean).join(", ");

  return (
    <div className="space-y-5">
      <Link
        to="/"
        className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground"
      >
        <ChevronLeft className="h-3.5 w-3.5" />
        Voltar ao ranking
      </Link>

      <div>
        <span className="mb-1.5 inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
          {STORE_TYPE_LABEL[store.type] || "Loja"}
        </span>
        <h1 className="flex items-center gap-1.5 font-heading text-[23px] font-bold leading-tight tracking-tight">
          <Store className="h-5 w-5 shrink-0 text-primary" />
          {store.name}
          {store.verified ? (
            <BadgeCheck className="h-4 w-4 shrink-0 text-primary" aria-label="Loja verificada" />
          ) : null}
        </h1>
        <p className="mt-1 text-[13px] text-muted-foreground">
          {[location, store.address].filter(Boolean).join(" · ") || "Localização não informada"}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {[
          { value: products.length, label: "produtos" },
          { value: captures, label: "capturas validadas" },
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

      <section>
        <h2 className="mb-2.5 font-heading text-[15px] font-semibold">
          Preços nesta loja
          <span className="ml-1.5 text-xs font-medium text-muted-foreground">
            do mais barato ao mais caro
          </span>
        </h2>
        <div className="space-y-2">
          {products.map((product) => (
            <Link
              key={product.product_key}
              to="/produto/$productKey"
              params={{ productKey: product.product_key }}
              className="flex items-center gap-3 rounded-2xl border border-border/80 bg-card p-3.5 transition-colors hover:border-primary/25"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate font-heading text-sm font-semibold">{product.product_name}</p>
                <p className="mt-0.5 text-[11px] text-muted-foreground">
                  {CATEGORY_LABEL[product.category] || "Outros"}
                  {product.unit ? ` · ${product.unit}` : ""}
                  <span className="mx-1 text-border">|</span>
                  <span className="num">{shortDate(product.captured_date)}</span>
                </p>
                {product.offer_until ? (
                  <p className="mt-1 text-[11px] font-semibold text-primary">
                    Oferta até <span className="num">{shortDate(product.offer_until)}</span>
                  </p>
                ) : null}
              </div>
              <div className="shrink-0 text-right">
                <p className="num font-heading text-[17px] font-bold text-primary">
                  {brl(product.price)}
                  {product.pack_quantity > 1 ? (
                    <span className="ml-0.5 text-[10px]">/un</span>
                  ) : null}
                </p>
                {product.pack_quantity > 1 ? (
                  <p className="num mt-0.5 text-[10px] font-semibold text-muted-foreground">
                    pack {brl(product.pack_price)}
                  </p>
                ) : null}
              </div>
            </Link>
          ))}
          {products.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-card/60 px-4 py-8 text-center">
              <p className="font-heading text-sm font-semibold">Ainda sem preços validados aqui</p>
              <p className="mx-auto mt-1 max-w-[30ch] text-xs leading-relaxed text-muted-foreground">
                Fotografe a gôndola desta loja e ajude a vizinhança a comparar.
              </p>
              <Link
                to="/capturar"
                className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground"
              >
                Capturar preço
              </Link>
            </div>
          ) : null}
        </div>
      </section>

      <div className="flex items-start gap-2.5 rounded-2xl bg-secondary/70 p-3.5">
        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
        <p className="text-[11px] leading-relaxed text-muted-foreground">
          Preços capturados pela comunidade e validados por curadores. Confirme na loja antes de
          comprar — ofertas podem acabar sem aviso.
        </p>
      </div>
    </div>
  );
}