import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { productKey } from "@/lib/format";
import { effectivePrice, packQuantity } from "@/lib/unit-price";
import { SUBCATEGORY_LABEL, categoryFor, subcategoryFor } from "@/lib/categories";
import { isSponsoredStore, isVerifiedStore } from "@/lib/plans";

const todayISO = () => new Date().toISOString().slice(0, 10);

/** Filtro de ofertas ativas: sem validade informada ou com validade a partir de hoje. */
const activeOffers = (query = {}) => ({
  ...query,
  $or: [
    { offer_until: "" },
    { offer_until: { $exists: false } },
    { offer_until: { $gte: todayISO() } },
  ],
});

async function assertReviewer(base44, user) {
  if (user?.role === "admin") return;
  const users = await base44.asServiceRole.entities.User.list();
  const profile = users.find((item) => item.id === user?.id);
  if (!profile?.is_curator) {
    throw Object.assign(new Error("Apenas curadores podem validar capturas."), { status: 403 });
  }
}

/** Ranking resumido + folhetos ativos para a tela inicial. */
export const getHomeData = createServerFn({ method: "GET" }).handler(async ({ context }) => {
  const base44 = context.getBase44();

  const captures = await base44.entities.PriceCapture.filter(
    activeOffers({ status: "aprovado" }),
    { sort: "price", limit: 300 },
  );
  // pack entra pelo preço da unidade, não pelo valor total do pacote
  const items = [...(captures.items ?? [])].sort(
    (a, b) => effectivePrice(a) - effectivePrice(b),
  );

  const storeRecords = await base44.entities.Store.filter({}, { limit: 500 });
  const storeInfo = new Map((storeRecords.items ?? []).map((store) => [store.id, store]));

  const byProduct = new Map();
  for (const item of items) {
    const key = item.product_key || productKey(item.product_name);
    const current = byProduct.get(key);
    if (!current) {
      byProduct.set(key, {
        product_key: key,
        product_name: item.product_name,
        brand: item.brand || "",
        item_type: item.item_type || "",
        category: categoryFor(item.product_name, item.category),
        unit: item.unit || "",
        packaging: item.packaging || "individual",
        pack_quantity: packQuantity(item),
        best_price: effectivePrice(item),
        pack_price: packQuantity(item) > 1 ? item.price : 0,
        store_id: item.store_id,
        store_name: item.store_name,
        offer_until: item.offer_until || "",
        captured_date: item.created_date,
        verified: isVerifiedStore(storeInfo.get(item.store_id)),
        stores: new Set([item.store_id]),
      });
    } else {
      current.stores.add(item.store_id);
    }
  }

  const products = [...byProduct.values()]
    .map(({ stores, ...rest }) => ({ ...rest, store_count: stores.size }))
    .sort((a, b) => new Date(b.captured_date) - new Date(a.captured_date));

  // ranking de lojas: quantos produtos cada uma tem com o menor preço da vizinhança
  const storeWins = new Map();
  const storeProducts = new Map();
  for (const product of products) {
    storeWins.set(product.store_id, (storeWins.get(product.store_id) || 0) + 1);
  }
  for (const item of items) {
    const key = item.product_key || productKey(item.product_name);
    if (!storeProducts.has(item.store_id)) storeProducts.set(item.store_id, new Set());
    storeProducts.get(item.store_id).add(key);
  }

  const storeRanking = [...storeWins.entries()]
    .map(([storeId, wins]) => {
      const store = storeInfo.get(storeId);
      return {
        store_id: storeId,
        store_name:
          store?.name || items.find((item) => item.store_id === storeId)?.store_name || "Loja",
        location: [store?.neighborhood, store?.city].filter(Boolean).join(", "),
        wins,
        products: storeProducts.get(storeId)?.size || 0,
        verified: isVerifiedStore(store),
        sponsored: isSponsoredStore(store),
      };
    })
    .sort((a, b) => b.wins - a.wins || b.products - a.products)
    .slice(0, 6);

  const flyers = await base44.entities.Flyer.filter(
    { active: true, valid_until: { $gte: todayISO() } },
    { sort: "-created_date", limit: 8 },
  );

  return {
    products,
    storeRanking,
    comparedProducts: products.length,
    offers: flyers.items ?? [],
    totalCaptures: items.length,
    totalStores: new Set(items.map((item) => item.store_id)).size,
  };
});

/** Ranking completo de um produto: lojas do mais barato ao mais caro. */
export const getProductRanking = createServerFn({ method: "GET" })
  .validator(z.object({ productKey: z.string().min(1).max(160) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const key = data.productKey;

    const captures = await base44.entities.PriceCapture.filter(
      activeOffers({ status: "aprovado", product_key: key }),
      { sort: "price", limit: 100 },
    );
    const items = captures.items ?? [];
    if (!items.length) return null;

    const byStore = new Map();
    for (const item of items) {
      if (!byStore.has(item.store_id)) byStore.set(item.store_id, item);
    }
    const storeIds = [...byStore.keys()];
    const storeRecords = await base44.entities.Store.filter(
      { id: { $in: storeIds } },
      { limit: 100 },
    );
    const storeInfo = new Map((storeRecords.items ?? []).map((store) => [store.id, store]));

    const stores = [...byStore.values()]
      .sort((a, b) => effectivePrice(a) - effectivePrice(b))
      .map((item) => {
        const store = storeInfo.get(item.store_id);
        return {
          id: item.id,
          store_id: item.store_id,
          store_name: item.store_name,
          address: store?.address || "",
          location: [store?.neighborhood, store?.city].filter(Boolean).join(", "),
          price: effectivePrice(item),
          pack_price: packQuantity(item) > 1 ? item.price : 0,
          offer_until: item.offer_until || "",
          captured_date: item.created_date,
          submitted_by_name: item.submitted_by_name || "Comunidade",
          verified: isVerifiedStore(store),
          sponsored: isSponsoredStore(store),
        };
      });

    return {
      product_key: key,
      product_name: items[0].product_name,
      unit: items[0].unit || "",
      brand: items[0].brand || "",
      item_type: items[0].item_type || "",
      packaging: items[0].packaging || "individual",
      pack_quantity: packQuantity(items[0]),
      category: categoryFor(items[0].product_name, items[0].category),
      captures: items.length,
      stores,
      sponsored: stores.filter((store) => store.sponsored),
    };
  });

/** Todos os produtos de uma categoria, do mais barato ao mais caro. */
export const getCategoryRanking = createServerFn({ method: "GET" })
  .validator(
    z.object({
      category: z.string().min(1).max(30),
      subcategory: z.string().max(30).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();

    const captures = await base44.entities.PriceCapture.filter(
      activeOffers({ status: "aprovado" }),
      { sort: "price", limit: 500 },
    );
    const items = (captures.items ?? []).filter(
      (item) => categoryFor(item.product_name, item.category) === data.category,
    );
    if (!items.length) return null;

    const subCounts = new Map();
    for (const item of items) {
      const key = subcategoryFor(item.product_name, data.category);
      if (key) subCounts.set(key, (subCounts.get(key) || 0) + 1);
    }
    const subcategories = [...subCounts.entries()]
      .map(([key, count]) => ({
        key,
        label: SUBCATEGORY_LABEL[data.category]?.[key] || key,
        count,
      }))
      .sort((a, b) => b.count - a.count);

    const scoped = data.subcategory
      ? items.filter(
          (item) => subcategoryFor(item.product_name, data.category) === data.subcategory,
        )
      : items;
    if (!scoped.length) return null;

    const storeRecords = await base44.entities.Store.filter({}, { limit: 500 });
    const storeInfo = new Map((storeRecords.items ?? []).map((store) => [store.id, store]));

    const byProduct = new Map();
    for (const item of scoped) {
      const key = item.product_key || productKey(item.product_name);
      const current = byProduct.get(key);
      if (!current) {
        byProduct.set(key, {
          product_key: key,
          product_name: item.product_name,
          brand: item.brand || "",
          item_type: item.item_type || "",
          unit: item.unit || "",
          packaging: item.packaging || "individual",
          pack_quantity: packQuantity(item),
          category: data.category,
          subcategory: subcategoryFor(item.product_name, data.category),
          best_price: effectivePrice(item),
          pack_price: packQuantity(item) > 1 ? item.price : 0,
          store_name: item.store_name,
          offer_until: item.offer_until || "",
          captured_date: item.created_date,
          verified: isVerifiedStore(storeInfo.get(item.store_id)),
          storeIds: new Set([item.store_id]),
          prices: [{ store_id: item.store_id, store_name: item.store_name, price: item.price }],
        });
      } else {
        current.storeIds.add(item.store_id);
        // a lista chega ordenada por preço: o primeiro preço de cada loja é o menor dela
        if (!current.prices.some((entry) => entry.store_id === item.store_id)) {
          current.prices.push({
            store_id: item.store_id,
            store_name: item.store_name,
            price: item.price,
          });
        }
      }
    }

    const products = [...byProduct.values()]
      .map(({ storeIds, ...rest }) => ({ ...rest, store_count: storeIds.size }))
      .sort((a, b) => a.best_price - b.best_price);

    const storeMap = new Map();
    for (const product of products) {
      for (const entry of product.prices) {
        const store = storeMap.get(entry.store_id);
        if (store) store.product_count += 1;
        else
          storeMap.set(entry.store_id, {
            store_id: entry.store_id,
            store_name: entry.store_name,
            product_count: 1,
          });
      }
    }
    const stores = [...storeMap.values()]
      .sort((a, b) => b.product_count - a.product_count)
      .slice(0, 6);

    return {
      category: data.category,
      subcategory: data.subcategory || "",
      subcategories,
      products,
      captures: scoped.length,
      storeCount: storeMap.size,
      stores,
    };
  });

/** Folhetos ativos, opcionalmente filtrados por tipo de fornecedor. */
export const getOffers = createServerFn({ method: "GET" })
  .validator(z.object({ type: z.string().max(30).optional() }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const query = { active: true, valid_until: { $gte: todayISO() } };
    if (data?.type && data.type !== "todos") query.store_type = data.type;

    const flyers = await base44.entities.Flyer.filter(query, {
      sort: "-created_date",
      limit: 60,
    });
    return flyers.items ?? [];
  });

/** Envia uma captura de preço para a fila de validação. */
export const submitCapture = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      product_name: z.string().min(2).max(120),
      brand: z.string().max(60).optional(),
      item_type: z.string().max(40).optional(),
      unit: z.string().max(30).optional(),
      category: z.string().max(30).optional(),
      packaging: z.enum(["individual", "pack"]).optional(),
      pack_quantity: z.number().int().min(2).max(999).optional(),
      store_id: z.string().min(1).max(80),
      price: z.number().positive().max(100000),
      offer_until: z.string().max(10).optional(),
      photo_uri: z.string().max(600).optional(),
      notes: z.string().max(300).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const store = await base44.asServiceRole.entities.Store.get(data.store_id);
    const category = categoryFor(data.product_name, data.category);
    const isPack = data.packaging === "pack" && data.pack_quantity;
    const variant = [data.item_type?.trim(), isPack ? `pack ${data.pack_quantity}` : ""]
      .filter(Boolean)
      .join(" ");

    return base44.asServiceRole.entities.PriceCapture.create({
      product_name: data.product_name.trim(),
      product_key: productKey(data.product_name, variant),
      brand: data.brand?.trim() || "",
      item_type: data.item_type?.trim() || "",
      packaging: isPack ? "pack" : "individual",
      pack_quantity: isPack ? data.pack_quantity : 0,
      category,
      subcategory: subcategoryFor(data.product_name, category),
      unit: data.unit?.trim() || "",
      store_id: store.id,
      store_name: store.name,
      price: data.price,
      offer_until: data.offer_until || "",
      photo_uri: data.photo_uri || "",
      notes: data.notes?.trim() || "",
      status: "pendente",
      submitted_by_name: context.user.full_name || context.user.email,
    });
  });

/** Fila de capturas pendentes para curadores e administradores. */
export const listPendingCaptures = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const base44 = context.getBase44();
    await assertReviewer(base44, context.user);

    const pending = await base44.asServiceRole.entities.PriceCapture.filter(
      { status: "pendente" },
      { sort: "-created_date", limit: 50 },
    );
    return pending.items ?? [];
  });

/** Aprova ou rejeita uma captura. */
export const reviewCapture = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      id: z.string().min(1).max(80),
      decision: z.enum(["aprovado", "rejeitado"]),
      note: z.string().max(200).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    await assertReviewer(base44, context.user);

    return base44.asServiceRole.entities.PriceCapture.update(data.id, {
      status: data.decision,
      reviewed_by_name: context.user.full_name || context.user.email,
      review_note: data.note?.trim() || "",
    });
  });

/** Aprova ou rejeita várias capturas de uma vez. */
export const reviewCaptures = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      ids: z.array(z.string().min(1).max(80)).min(1).max(100),
      decision: z.enum(["aprovado", "rejeitado"]),
      note: z.string().max(200).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    await assertReviewer(base44, context.user);

    const reviewer = context.user.full_name || context.user.email;
    await base44.asServiceRole.entities.PriceCapture.bulkUpdate(
      data.ids.map((id) => ({
        id,
        status: data.decision,
        reviewed_by_name: reviewer,
        review_note: data.note?.trim() || "",
      })),
    );

    return { updated: data.ids.length };
  });

/** Promove ou remove um curador (somente administrador). */
export const setCurator = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ user_id: z.string().min(1).max(80), is_curator: z.boolean() }))
  .handler(async ({ data, context }) => {
    if (context.user.role !== "admin") {
      throw Object.assign(new Error("Somente administradores podem definir curadores."), {
        status: 403,
      });
    }
    const base44 = context.getBase44();
    await base44.asServiceRole.entities.User.update(data.user_id, {
      is_curator: data.is_curator,
    });
    return { ok: true };
  });

/** Página da loja: produtos com o menor preço capturado nela. */
export const getStorePage = createServerFn({ method: "GET" })
  .validator(z.object({ storeId: z.string().min(1).max(80) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const store = await base44.entities.Store.get(data.storeId).catch((error) => {
      if (error.status === 404) return null;
      throw error;
    });
    if (!store) return null;

    const captures = await base44.entities.PriceCapture.filter(
      activeOffers({ status: "aprovado", store_id: data.storeId }),
      { sort: "-created_date", limit: 200 },
    );
    const items = captures.items ?? [];

    const byProduct = new Map();
    for (const item of items) {
      const key = item.product_key || productKey(item.product_name);
      const price = effectivePrice(item);
      const current = byProduct.get(key);
      if (!current || price < current.price) {
        byProduct.set(key, {
          product_key: key,
          product_name: item.product_name,
          category: categoryFor(item.product_name, item.category),
          unit: item.unit || "",
          price,
          pack_price: packQuantity(item) > 1 ? item.price : 0,
          pack_quantity: packQuantity(item),
          offer_until: item.offer_until || "",
          captured_date: item.created_date,
        });
      }
    }

    return {
      store: {
        id: store.id,
        name: store.name,
        type: store.type || "supermercado",
        neighborhood: store.neighborhood || "",
        city: store.city || "",
        address: store.address || "",
        verified: isVerifiedStore(store),
        sponsored: isSponsoredStore(store),
      },
      products: [...byProduct.values()].sort((a, b) => a.price - b.price),
      captures: items.length,
    };
  });