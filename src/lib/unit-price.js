const MULTI_RE = /(\d+)\s*[x×]\s*(\d+(?:[.,]\d+)?)\s*(mg|kg|g|ml|l|un|unid|unidades?)\b/;
const SINGLE_UNITS_RE = /(\d+)\s*(un|unid|unidades?)\b/i;
const PACK_RE = /\b(pack|fardo|leve|combo)\b/;

/** Quantidade de itens dentro do pack (0 quando o item é individual). */
export function packQuantity(product) {
  const declared = Number(product?.pack_quantity) || 0;
  if (declared > 1) return declared;

  const name = String(product?.product_name || "");
  const multi = name.match(MULTI_RE);
  if (multi) return Number(multi[1]);

  if (PACK_RE.test(name.toLowerCase())) {
    const single = name.match(SINGLE_UNITS_RE);
    if (single) return Number(single[1]);
  }

  return 0;
}

/** Preço comparável: valor do item dividido pela quantidade de itens do pack. */
export function effectivePrice(product) {
  const price = Number(product?.price ?? product?.best_price) || 0;
  const quantity = packQuantity(product);
  return quantity > 1 ? price / quantity : price;
}

/** Preço por unidade — só existe quando o item é um pack. */
export function unitPrice(product) {
  const quantity = packQuantity(product);
  if (quantity < 2) return null;
  return { value: effectivePrice(product), label: "un", quantity };
}