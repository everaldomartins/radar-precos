import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { FileUp, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { inputClass, labelClass, primaryButtonClass } from "@/lib/ui";
import { todayISO } from "@/lib/files";

export default function FlyerForm({ stores }) {
  const queryClient = useQueryClient();
  const [storeId, setStoreId] = useState("");
  const [title, setTitle] = useState("");
  const [validFrom, setValidFrom] = useState(todayISO());
  const [validUntil, setValidUntil] = useState("");
  const [fileUrl, setFileUrl] = useState("");
  const [fileName, setFileName] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const pickFile = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
      setFileUrl(file_url);
      setFileName(file.name);
    } catch (err) {
      toast.error(err?.message || "Falha ao enviar o arquivo.");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const store = stores.find((item) => item.id === storeId);
    if (!store) return toast.error("Selecione o fornecedor.");
    if (!title.trim()) return toast.error("Informe o título do folheto.");
    if (!validUntil) return toast.error("Informe a validade do folheto.");

    setSaving(true);
    try {
      await base44.entities.Flyer.create({
        title: title.trim(),
        store_id: store.id,
        store_name: store.name,
        store_type: store.type || "supermercado",
        file_url: fileUrl,
        valid_from: validFrom,
        valid_until: validUntil,
        active: true,
      });
      await queryClient.invalidateQueries({ queryKey: ["flyers"] });
      toast.success("Folheto publicado.");
      setTitle("");
      setValidUntil("");
      setFileUrl("");
      setFileName("");
    } catch (err) {
      toast.error(err?.message || "Não foi possível publicar o folheto.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3.5 rounded-2xl border border-border/80 bg-card p-4">
      <p className="font-heading text-[15px] font-semibold">Novo folheto</p>

      <div>
        <label className={labelClass} htmlFor="fornecedor">
          Fornecedor
        </label>
        <select
          id="fornecedor"
          value={storeId}
          onChange={(event) => setStoreId(event.target.value)}
          className={inputClass}
        >
          <option value="">Selecione</option>
          {stores.map((store) => (
            <option key={store.id} value={store.id}>
              {store.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className={labelClass} htmlFor="titulo">
          Título
        </label>
        <input
          id="titulo"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Ex: Semana do arroz e feijão"
          className={inputClass}
        />
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label className={labelClass} htmlFor="inicio">
            Início
          </label>
          <input
            id="inicio"
            type="date"
            value={validFrom}
            onChange={(event) => setValidFrom(event.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="fim">
            Validade
          </label>
          <input
            id="fim"
            type="date"
            value={validUntil}
            onChange={(event) => setValidUntil(event.target.value)}
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <span className={labelClass}>Arquivo (imagem ou PDF)</span>
        <label className="flex h-20 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-secondary/40 px-3 text-xs font-semibold text-muted-foreground transition-colors hover:border-primary/40">
          {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileUp className="h-4 w-4" />}
          <span className="truncate">{fileName || "Escolher arquivo do folheto"}</span>
          <input
            type="file"
            accept="image/*,application/pdf"
            onChange={pickFile}
            className="hidden"
          />
        </label>
      </div>

      <button type="submit" disabled={saving || uploading} className={primaryButtonClass}>
        {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        Publicar folheto
      </button>
    </form>
  );
}