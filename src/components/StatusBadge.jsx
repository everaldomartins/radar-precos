import { cn } from "@/lib/utils";

const STYLES = {
  pendente: "bg-amber-100 text-amber-800",
  aprovado: "bg-brand-lime/30 text-primary",
  rejeitado: "bg-red-100 text-red-700",
};

const LABELS = {
  pendente: "Pendente",
  aprovado: "Aprovado",
  rejeitado: "Rejeitado",
};

export default function StatusBadge({ status, className }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider",
        STYLES[status] || "bg-muted text-muted-foreground",
        className,
      )}
    >
      {LABELS[status] || status}
    </span>
  );
}