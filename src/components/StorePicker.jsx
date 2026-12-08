import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, X } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { STORE_TYPES } from "@/lib/labels";
import { inputClass, labelClass } from "@/lib/ui";

export default function StorePicker({ value, onChange }) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [type, setType] = useState("supermercado");
  const [neighborhood, setNeighborhood] = useState("");
  const [saving, setSaving] = useState(false);

  const { data: stores = [] } = useQuery({
    queryKey: ["stores"],
    queryFn: async () => {
      const page = await base44.entities.Store.filter(
        { active: true },
        { sort: "name", limit: 200 },
      );
      return page.items ?? [];
    },
  });

  const createStore = async () => {
    if (!name.trim()) {
      toast.error("Informe o nome da loja.");
      return;
    }
    setSaving(true);
    try {
      const store = await base44.entities.Store.create({
        name: name.trim(),
        type,
        neighborhood: neighborhood.trim(),
        active: true,
      });
      await queryClient.invalidateQueries({ queryKey: ["stores"] });
      onChange(store.id);
      setName("");
      setNeighborhood("");
      setOpen(false);
      toast.success("Loja cadastrada.");
    } catch (err) {
      toast.error(err?.message || "Não foi possível cadastrar a loja.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="flex items-end justify-between gap-2">
        <label className={labelClass} htmlFor="loja">
          Loja
        </label>
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="mb-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-primary"
        >
          {open ? <X className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
          {open ? "Cancelar" : "Nova loja"}
        </button>
      </div>

      <select
        id="loja"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={inputClass}
      >
        <option value="">Selecione a loja</option>
        {stores.map((store) => (
          <option key={store.id} value={store.id}>
            {store.name}
          </option>
        ))}
      </select>

      {open ? (
        <div className="mt-2.5 space-y-2 rounded-xl border border-dashed border-border bg-secondary/40 p-3">
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Nome da loja"
            className={inputClass}
          />
          <div className="grid grid-cols-2 gap-2">
            <select
              value={type}
              onChange={(event) => setType(event.target.value)}
              className={inputClass}
            >
              {STORE_TYPES.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
            <input
              value={neighborhood}
              onChange={(event) => setNeighborhood(event.target.value)}
              placeholder="Bairro"
              className={inputClass}
            />
          </div>
          <button
            type="button"
            onClick={createStore}
            disabled={saving}
            className="h-10 w-full rounded-xl bg-primary text-xs font-semibold text-primary-foreground disabled:opacity-50"
          >
            {saving ? "Salvando…" : "Salvar loja"}
          </button>
        </div>
      ) : null}
    </div>
  );
}