import { createFileRoute } from "@tanstack/react-router";
import CaptureForm from "@/components/capture/CaptureForm";

export const Route = createFileRoute("/_authed/capturar")({
  validateSearch: (search) => ({
    produto: typeof search.produto === "string" ? search.produto : undefined,
  }),
  head: () => ({
    meta: [{ title: "Capturar preço — Gôndola" }],
  }),
  component: CapturePage,
});

function CapturePage() {
  const { produto } = Route.useSearch();

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-heading text-[22px] font-bold tracking-tight">Capturar preço</h1>
        <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
          Preencha o que está na etiqueta. A captura vai para a fila de validação da comunidade.
        </p>
      </div>
      <CaptureForm initialProduct={produto || ""} />
    </div>
  );
}