import { FlaskConical } from "lucide-react";

export default function BetaNotice() {
  return (
    <div className="flex items-start gap-2.5 rounded-2xl border border-brand-lime/40 bg-brand-lime/15 p-3.5">
      <FlaskConical className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
      <div>
        <p className="font-heading text-[12px] font-semibold text-primary">
          Estamos em fase de testes
        </p>
        <p className="mt-0.5 text-[11px] leading-relaxed text-primary/70">
          O app ainda não está finalizado: preços, lojas e recursos podem mudar durante o beta.
          Obrigado por ajudar a construir o Gôndola.
        </p>
      </div>
    </div>
  );
}