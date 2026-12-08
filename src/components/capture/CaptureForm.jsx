import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import { Camera, CheckCircle2, ImagePlus, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import StorePicker from "@/components/StorePicker";
import { submitCapture } from "@/lib/server-fns";
import { CATEGORIES } from "@/lib/categories";
import { inputClass, labelClass, primaryButtonClass } from "@/lib/ui";

export default function CaptureForm({ initialProduct = "" }) {
  const submit = useServerFn(submitCapture);
  const [product, setProduct] = useState(initialProduct);
  const [brand, setBrand] = useState("");
  const [itemType, setItemType] = useState("");
  const [unit, setUnit] = useState("");
  const [packaging, setPackaging] = useState("individual");
  const [packQty, setPackQty] = useState("");
  const [category, setCategory] = useState("");
  const [storeId, setStoreId] = useState("");
  const [price, setPrice] = useState("");
  const [offerUntil, setOfferUntil] = useState("");
  const [notes, setNotes] = useState("");
  const [photoUri, setPhotoUri] = useState("");
  const [preview, setPreview] = useState("");
  const [uploading, setUploading] = useState(false);
  const [done, setDone] = useState(false);

  const mutation = useMutation({
    mutationFn: (payload) => submit({ data: payload }),
    onSuccess: () => {
      setDone(true);
      setProduct("");
      setBrand("");
      setItemType("");
      setUnit("");
      setPackaging("individual");
      setPackQty("");
      setCategory("");
      setPrice("");
      setOfferUntil("");
      setNotes("");
      setPhotoUri("");
      setPreview("");
    },
    onError: (error) => toast.error(error?.message || "Não foi possível enviar a captura."),
  });

  const pickPhoto = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setPreview(URL.createObjectURL(file));
    setUploading(true);
    try {
      const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file });
      setPhotoUri(file_uri);
    } catch (err) {
      toast.error(err?.message || "Falha ao enviar a foto.");
      setPreview("");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const parsed = Number(String(price).replace(",", "."));

    if (!product.trim()) return toast.error("Informe o produto.");
    if (!storeId) return toast.error("Selecione a loja.");
    if (!Number.isFinite(parsed) || parsed <= 0) return toast.error("Informe um preço válido.");

    const quantity = Number(packQty);
    if (packaging === "pack" && (!Number.isFinite(quantity) || quantity < 2)) {
      return toast.error("Informe quantos itens vêm no pack.");
    }

    mutation.mutate({
      product_name: product.trim(),
      brand: brand.trim() || undefined,
      item_type: itemType.trim() || undefined,
      unit: unit.trim() || undefined,
      packaging,
      pack_quantity: packaging === "pack" ? Math.round(quantity) : undefined,
      category: category || undefined,
      store_id: storeId,
      price: Math.round(parsed * 100) / 100,
      offer_until: offerUntil || undefined,
      photo_uri: photoUri || undefined,
      notes: notes.trim() || undefined,
    });
  };

  if (done) {
    return (
      <div className="rounded-2xl border border-primary/20 bg-brand-lime/15 p-6 text-center">
        <CheckCircle2 className="mx-auto h-8 w-8 text-primary" />
        <p className="mt-2 font-heading text-base font-semibold">Captura enviada!</p>
        <p className="mx-auto mt-1 max-w-[32ch] text-xs leading-relaxed text-muted-foreground">
          Ela entra na fila de validação e, depois de aprovada por um curador, aparece no ranking.
        </p>
        <div className="mt-4 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => setDone(false)}
            className="h-11 w-full rounded-xl bg-primary text-sm font-semibold text-primary-foreground"
          >
            Capturar outro preço
          </button>
          <Link
            to="/perfil"
            className="inline-flex h-11 w-full items-center justify-center rounded-xl border border-border bg-card text-sm font-semibold"
          >
            Ver minhas capturas
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <span className={labelClass}>Foto da gôndola</span>
        {preview ? (
          <div className="relative overflow-hidden rounded-2xl border border-border">
            <img src={preview} alt="Prévia da foto da gôndola" className="h-40 w-full object-cover" />
            <button
              type="button"
              onClick={() => {
                setPreview("");
                setPhotoUri("");
              }}
              className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/55 text-white"
              aria-label="Remover foto"
            >
              <X className="h-3.5 w-3.5" />
            </button>
            {uploading ? (
              <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-full bg-black/60 px-2 py-1 text-[10px] font-semibold text-white">
                <Loader2 className="h-3 w-3 animate-spin" /> enviando…
              </span>
            ) : null}
          </div>
        ) : (
          <label className="flex h-32 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl border border-dashed border-border bg-secondary/40 text-muted-foreground transition-colors hover:border-primary/40 hover:bg-secondary/70">
            <ImagePlus className="h-6 w-6" strokeWidth={1.7} />
            <span className="text-xs font-semibold text-foreground">Fotografar a prateleira</span>
            <span className="text-[10px]">opcional, mas ajuda o curador a validar</span>
            <input
              type="file"
              accept="image/*"
              capture="environment"
              onChange={pickPhoto}
              className="hidden"
            />
          </label>
        )}
      </div>

      <div>
        <label className={labelClass} htmlFor="produto">
          Produto
        </label>
        <input
          id="produto"
          value={product}
          onChange={(event) => setProduct(event.target.value)}
          placeholder="Ex: Arroz branco 5 kg"
          className={inputClass}
        />
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label className={labelClass} htmlFor="fabricante">
            Fabricante
          </label>
          <input
            id="fabricante"
            value={brand}
            onChange={(event) => setBrand(event.target.value)}
            placeholder="Ex: Camil"
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="tipo-item">
            Tipo
          </label>
          <input
            id="tipo-item"
            value={itemType}
            onChange={(event) => setItemType(event.target.value)}
            placeholder="Ex: parboilizado, tipo 1"
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label className={labelClass} htmlFor="categoria">
          Categoria
        </label>
        <select
          id="categoria"
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          className={inputClass}
        >
          <option value="">Automática (pelo nome do produto)</option>
          {CATEGORIES.map((item) => (
            <option key={item.key} value={item.key}>
              {item.label}
            </option>
          ))}
        </select>
        <p className="mt-1 text-[10px] text-muted-foreground">
          Organiza o ranking por seção do mercado. Ex: leite longa vida fica em Frios e laticínios.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label className={labelClass} htmlFor="unidade">
            Unidade
          </label>
          <input
            id="unidade"
            value={unit}
            onChange={(event) => setUnit(event.target.value)}
            placeholder="5 kg / 1 L"
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="preco">
            Preço
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-muted-foreground">
              R$
            </span>
            <input
              id="preco"
              value={price}
              onChange={(event) => setPrice(event.target.value)}
              placeholder="0,00"
              inputMode="decimal"
              className={`${inputClass} num pl-9`}
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label className={labelClass} htmlFor="empacotamento">
            Empacotamento
          </label>
          <select
            id="empacotamento"
            value={packaging}
            onChange={(event) => setPackaging(event.target.value)}
            className={inputClass}
          >
            <option value="individual">Individual</option>
            <option value="pack">Pack</option>
          </select>
        </div>
        {packaging === "pack" ? (
          <div>
            <label className={labelClass} htmlFor="qtd-pack">
              Qtd. no pack
            </label>
            <input
              id="qtd-pack"
              value={packQty}
              onChange={(event) => setPackQty(event.target.value)}
              placeholder="Ex: 5"
              inputMode="numeric"
              className={`${inputClass} num`}
            />
          </div>
        ) : null}
      </div>
      {packaging === "pack" ? (
        <p className="-mt-2 text-[10px] text-muted-foreground">
          Informe o preço total do pack — o app calcula o preço unitário para comparar.
        </p>
      ) : null}

      <div>
        <label className={labelClass} htmlFor="oferta-ate">
          Oferta válida até
        </label>
        <input
          id="oferta-ate"
          type="date"
          value={offerUntil}
          onChange={(event) => setOfferUntil(event.target.value)}
          className={`${inputClass} num`}
        />
        <p className="mt-1 text-[10px] text-muted-foreground">
          Opcional — deixe vazio se o preço não é uma promoção.
        </p>
      </div>

      <StorePicker value={storeId} onChange={setStoreId} />

      <div>
        <label className={labelClass} htmlFor="obs">
          Observação
        </label>
        <textarea
          id="obs"
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          rows={2}
          placeholder="Ex: promoção só até domingo"
          className={`${inputClass} h-auto py-3`}
        />
      </div>

      <button type="submit" disabled={mutation.isPending || uploading} className={primaryButtonClass}>
        {mutation.isPending ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Camera className="h-4 w-4" />
        )}
        Enviar para validação
      </button>
      <p className="text-center text-[11px] leading-relaxed text-muted-foreground">
        A foto é armazenada de forma privada e só o curador que validar a captura consegue abri-la.
      </p>
    </form>
  );
}