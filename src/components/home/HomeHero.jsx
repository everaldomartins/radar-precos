import { Search, X } from "lucide-react";

export default function HomeHero({ query, onQueryChange }) {
  return (
    <section className="relative overflow-hidden rounded-[26px] bg-primary px-5 pb-5 pt-6 text-primary-foreground shadow-[0_10px_30px_-12px_rgba(11,60,44,0.55)]">
      <div className="pointer-events-none absolute -right-12 -top-16 h-44 w-44 rounded-full bg-brand-lime/25 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-16 -left-10 h-32 w-32 rounded-full bg-white/5 blur-xl" />

      <p className="relative text-[10px] font-semibold uppercase tracking-[0.2em] text-brand-lime">
        Preços da vizinhança
      </p>
      <h1 className="relative mt-2 max-w-[15ch] font-heading text-[25px] font-bold leading-[1.12] tracking-tight">
        Quanto tá custando hoje?
      </h1>
      <p className="relative mt-2 max-w-[34ch] text-[13px] leading-relaxed text-primary-foreground/70">
        Preços reais de gôndola, compartilhados pela comunidade — com loja e data em cada valor.
      </p>

      <div className="relative mt-4">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted-foreground" />
        <input
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Buscar produto (ex: arroz 5kg)"
          className="h-14 w-full rounded-2xl border-0 bg-white pl-11 pr-11 text-[15px] font-medium text-foreground shadow-sm outline-none placeholder:font-normal placeholder:text-muted-foreground focus:ring-2 focus:ring-brand-lime"
          aria-label="Buscar produto"
        />
        {query ? (
          <button
            type="button"
            onClick={() => onQueryChange("")}
            className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-muted text-muted-foreground transition-colors hover:bg-secondary"
            aria-label="Limpar busca"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        ) : null}
      </div>
    </section>
  );
}