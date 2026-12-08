import { useState } from "react";
import { Check, MapPin, Pencil, Trash2, X } from "lucide-react";
import { STORE_TYPE_LABEL } from "@/lib/labels";
import { PLAN_LIST, PLAN_STATUS_LABEL, planOf } from "@/lib/plans";
import { inputClass, labelClass } from "@/lib/ui";

export default function StoreRow({ store, onToggle, onRemove, onSave }) {
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    neighborhood: "",
    city: "",
    address: "",
    plan: "gratis",
    plan_status: "ativo",
    sponsored_until: "",
  });

  const startEdit = () => {
    setForm({
      neighborhood: store.neighborhood || "",
      city: store.city || "",
      address: store.address || "",
      plan: store.plan || "gratis",
      plan_status: store.plan_status || "ativo",
      sponsored_until: store.sponsored_until || "",
    });
    setEditing(true);
  };

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await onSave(store.id, {
        neighborhood: form.neighborhood.trim(),
        city: form.city.trim(),
        address: form.address.trim(),
        plan: form.plan,
        plan_status: form.plan_status,
        sponsored_until: form.sponsored_until,
      });
      setEditing(false);
    } finally {
      setSaving(false);
    }
  };

  if (editing) {
    return (
      <form
        onSubmit={submit}
        className="space-y-2.5 rounded-2xl border border-primary/25 bg-card p-3.5"
      >
        <p className="font-heading text-sm font-semibold">{store.name}</p>
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className={labelClass} htmlFor={`bairro-${store.id}`}>
              Bairro
            </label>
            <input
              id={`bairro-${store.id}`}
              value={form.neighborhood}
              onChange={(event) => setForm({ ...form, neighborhood: event.target.value })}
              placeholder="Centro"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass} htmlFor={`cidade-${store.id}`}>
              Cidade
            </label>
            <input
              id={`cidade-${store.id}`}
              value={form.city}
              onChange={(event) => setForm({ ...form, city: event.target.value })}
              placeholder="São Paulo"
              className={inputClass}
            />
          </div>
        </div>
        <div>
          <label className={labelClass} htmlFor={`endereco-${store.id}`}>
            Endereço
          </label>
          <input
            id={`endereco-${store.id}`}
            value={form.address}
            onChange={(event) => setForm({ ...form, address: event.target.value })}
            placeholder="Rua, número"
            className={inputClass}
          />
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className={labelClass} htmlFor={`plano-${store.id}`}>
              Plano
            </label>
            <select
              id={`plano-${store.id}`}
              value={form.plan}
              onChange={(event) => setForm({ ...form, plan: event.target.value })}
              className={inputClass}
            >
              {PLAN_LIST.map((plan) => (
                <option key={plan.key} value={plan.key}>
                  {plan.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass} htmlFor={`assinatura-${store.id}`}>
              Assinatura
            </label>
            <select
              id={`assinatura-${store.id}`}
              value={form.plan_status}
              onChange={(event) => setForm({ ...form, plan_status: event.target.value })}
              className={inputClass}
            >
              {Object.entries(PLAN_STATUS_LABEL).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className={labelClass} htmlFor={`patrocinio-${store.id}`}>
            Destaque até
          </label>
          <input
            id={`patrocinio-${store.id}`}
            type="date"
            value={form.sponsored_until}
            onChange={(event) => setForm({ ...form, sponsored_until: event.target.value })}
            className={`${inputClass} num`}
          />
          <p className="mt-1 text-[10px] text-muted-foreground">
            Vale só para o plano Premium. Vazio = sem destaque.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-primary text-[13px] font-semibold text-primary-foreground disabled:opacity-50"
          >
            <Check className="h-4 w-4" />
            Salvar
          </button>
          <button
            type="button"
            onClick={() => setEditing(false)}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-border px-3 text-[13px] font-semibold text-muted-foreground"
          >
            <X className="h-4 w-4" />
            Cancelar
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="flex items-center gap-3 rounded-2xl border border-border/80 bg-card p-3.5">
      <div className="min-w-0 flex-1">
        <p className="truncate font-heading text-sm font-semibold">{store.name}</p>
        <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
          {STORE_TYPE_LABEL[store.type] || "Loja"}
          {[store.neighborhood, store.city].filter(Boolean).map((part) => ` · ${part}`).join("")}
          {` · ${planOf(store).label}`}
        </p>
        <p className="mt-0.5 flex items-center gap-1 truncate text-[11px] text-muted-foreground">
          <MapPin className="h-3 w-3 shrink-0" />
          <span className="truncate">{store.address || "Endereço não informado"}</span>
        </p>
      </div>
      <button
        type="button"
        onClick={startEdit}
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
        aria-label="Editar endereço"
      >
        <Pencil className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        onClick={() => onToggle(store)}
        className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${
          store.active ? "bg-brand-lime/30 text-primary" : "bg-muted text-muted-foreground"
        }`}
      >
        {store.active ? "ativa" : "inativa"}
      </button>
      <button
        type="button"
        onClick={() => onRemove(store)}
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
        aria-label="Remover loja"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}