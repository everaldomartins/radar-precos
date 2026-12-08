import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import AccessGate from "@/components/AccessGate";
import StoreRow from "@/components/admin/StoreRow";
import { STORE_TYPES } from "@/lib/labels";
import { inputClass, labelClass } from "@/lib/ui";

export const Route = createFileRoute("/_authed/admin/lojas")({
  head: () => ({ meta: [{ title: "Lojas e fornecedores — Gôndola" }] }),
  component: StoresAdminPage,
});

function StoresAdminPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-heading text-[22px] font-bold tracking-tight">Lojas e fornecedores</h1>
        <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
          Supermercados, farmácias e açougues da região. Só lojas ativas aparecem para a comunidade.
        </p>
      </div>
      <AccessGate need="admin">
        <StoresAdmin />
      </AccessGate>
    </div>
  );
}

function StoresAdmin() {
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [type, setType] = useState("supermercado");
  const [neighborhood, setNeighborhood] = useState("");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [saving, setSaving] = useState(false);

  const { data: stores = [] } = useQuery({
    queryKey: ["stores", "admin"],
    queryFn: async () => {
      const page = await base44.entities.Store.filter({}, { sort: "name", limit: 200 });
      return page.items ?? [];
    },
  });

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ["stores"] });
    queryClient.invalidateQueries({ queryKey: ["stores", "admin"] });
    queryClient.invalidateQueries({ queryKey: ["stores", "all"] });
  };

  const addStore = async (event) => {
    event.preventDefault();
    if (!name.trim()) return toast.error("Informe o nome da loja.");
    setSaving(true);
    try {
      await base44.entities.Store.create({
        name: name.trim(),
        type,
        neighborhood: neighborhood.trim(),
        city: city.trim(),
        address: address.trim(),
        active: true,
      });
      setName("");
      setNeighborhood("");
      setCity("");
      setAddress("");
      refresh();
      toast.success("Loja cadastrada.");
    } catch (err) {
      toast.error(err?.message || "Não foi possível cadastrar a loja.");
    } finally {
      setSaving(false);
    }
  };

  const saveAddress = async (id, patch) => {
    try {
      await base44.entities.Store.update(id, patch);
      refresh();
      toast.success("Endereço atualizado.");
    } catch (err) {
      toast.error(err?.message || "Não foi possível salvar o endereço.");
    }
  };

  const toggleActive = async (store) => {
    try {
      await base44.entities.Store.update(store.id, { active: !store.active });
      refresh();
    } catch (err) {
      toast.error(err?.message || "Não foi possível alterar a loja.");
    }
  };

  const remove = async (store) => {
    try {
      await base44.entities.Store.delete(store.id);
      refresh();
      toast.success("Loja removida.");
    } catch (err) {
      toast.error(err?.message || "Não foi possível remover a loja.");
    }
  };

  return (
    <div className="space-y-5">
      <form onSubmit={addStore} className="space-y-3 rounded-2xl border border-border/80 bg-card p-4">
        <p className="font-heading text-[15px] font-semibold">Nova loja</p>
        <div>
          <label className={labelClass} htmlFor="nome-loja">
            Nome
          </label>
          <input
            id="nome-loja"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Ex: Mercado Bom Preço"
            className={inputClass}
          />
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className={labelClass} htmlFor="tipo-loja">
              Tipo
            </label>
            <select
              id="tipo-loja"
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
          </div>
          <div>
            <label className={labelClass} htmlFor="bairro">
              Bairro
            </label>
            <input
              id="bairro"
              value={neighborhood}
              onChange={(event) => setNeighborhood(event.target.value)}
              placeholder="Centro"
              className={inputClass}
            />
          </div>
        </div>
        <div>
          <label className={labelClass} htmlFor="cidade">
            Cidade
          </label>
          <input
            id="cidade"
            value={city}
            onChange={(event) => setCity(event.target.value)}
            placeholder="São Paulo"
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="endereco">
            Endereço
          </label>
          <input
            id="endereco"
            value={address}
            onChange={(event) => setAddress(event.target.value)}
            placeholder="Rua, número — aparece no detalhe do preço"
            className={inputClass}
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-primary text-sm font-semibold text-primary-foreground disabled:opacity-50"
        >
          <Plus className="h-4 w-4" />
          Cadastrar loja
        </button>
      </form>

      <section>
        <h2 className="mb-2.5 font-heading text-[15px] font-semibold">Lojas cadastradas</h2>
        <div className="space-y-2">
          {stores.map((store) => (
            <StoreRow
              key={store.id}
              store={store}
              onToggle={toggleActive}
              onRemove={remove}
              onSave={saveAddress}
            />
          ))}
          {stores.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-border bg-card/60 px-4 py-8 text-center text-xs text-muted-foreground">
              Nenhuma loja cadastrada ainda.
            </p>
          ) : null}
        </div>
      </section>
    </div>
  );
}