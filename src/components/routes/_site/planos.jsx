import { createFileRoute } from "@tanstack/react-router";
import { BadgeCheck, Megaphone, Zap } from "lucide-react";
import { toast } from "sonner";
import PlanCard from "@/components/planos/PlanCard";
import { PLAN_LIST } from "@/lib/plans";

export const Route = createFileRoute("/_site/planos")({
  head: () => ({
    meta: [
      { title: "Planos para lojas e fornecedores — Gôndola" },
      {
        name: "description",
        content:
          "Publique suas ofertas no Gôndola por API, ganhe o selo de loja verificada e apareça em destaque no ranking de preços da sua região.",
      },
    ],
  }),
  component: PlansPage,
});

const HIGHLIGHTS = [
  {
    icon: Zap,
    title: "Ofertas por API",
    text: "Sua loja envia preços e validade direto do sistema, sem digitar nada.",
  },
  {
    icon: BadgeCheck,
    title: "Selo de verificada",
    text: "Preço enviado pela própria loja aparece marcado no ranking.",
  },
  {
    icon: Megaphone,
    title: "Destaque patrocinado",
    text: "Seu preço no topo do produto, sempre identificado como patrocinado.",
  },
];

function PlansPage() {
  const select = (plan) =>
    toast.info(
      plan.price === 0
        ? "Plano Grátis já vale para toda loja cadastrada — envie ofertas pela API."
        : `Assinatura online do plano ${plan.label} está em ativação. A equipe Gôndola ativa o plano manualmente enquanto isso.`,
    );

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary">
          Para lojas e fornecedores
        </p>
        <h1 className="mt-1.5 font-heading text-[24px] font-bold leading-tight tracking-tight">
          Coloque seus preços no ranking da vizinhança
        </h1>
        <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
          O Gôndola já mostra onde cada produto está mais barato. Com um plano, sua loja alimenta o
          ranking por API e ganha visibilidade dentro do app.
        </p>
      </div>

      <div className="grid gap-2 sm:grid-cols-3">
        {HIGHLIGHTS.map(({ icon: Icon, title, text }) => (
          <div key={title} className="rounded-2xl border border-border/70 bg-card p-3">
            <Icon className="h-4 w-4 text-primary" />
            <p className="mt-1.5 font-heading text-[13px] font-semibold">{title}</p>
            <p className="mt-0.5 text-[11px] leading-snug text-muted-foreground">{text}</p>
          </div>
        ))}
      </div>

      <section>
        <h2 className="mb-2.5 font-heading text-[15px] font-semibold">Planos</h2>
        <div className="grid gap-2.5 md:grid-cols-3">
          {PLAN_LIST.map((plan) => (
            <PlanCard key={plan.key} plan={plan} onSelect={select} />
          ))}
        </div>
      </section>

      <p className="rounded-2xl border border-primary/20 bg-brand-lime/15 p-3.5 text-[11px] leading-relaxed text-primary">
        Assinatura online em ativação: até o pagamento ser liberado, a equipe Gôndola ativa o plano
        da sua loja manualmente — é só solicitar pelo contato do app.
      </p>

      <p className="rounded-2xl bg-secondary/70 p-3.5 text-[11px] leading-relaxed text-muted-foreground">
        O plano vale por loja (CNPJ) e a cobrança é mensal. O limite de ofertas é contado por mês
        no envio pela API — ao passar do limite, o envio é recusado e a loja é avisada. O destaque
        patrocinado aparece sempre identificado e não altera a ordem real do ranking.
      </p>
    </div>
  );
}