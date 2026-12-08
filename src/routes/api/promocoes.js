import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { secrets } from "base44:runtime";
import { productKey } from "@/lib/format";
import { categoryFor, subcategoryFor } from "@/lib/categories";
import { monthlyLimit, planOf } from "@/lib/plans";

const ItemSchema = z.object({
  store_id: z.string().min(1).max(80).optional(),
  store_name: z.string().min(1).max(120).optional(),
  product_name: z.string().min(2).max(120),
  brand: z.string().max(60).optional(),
  item_type: z.string().max(40).optional(),
  category: z.string().max(30).optional(),
  unit: z.string().max(30).optional(),
  packaging: z.enum(["individual", "pack"]).optional(),
  pack_quantity: z.number().int().min(2).max(999).optional(),
  price: z.number().positive().max(100000),
  offer_until: z.string().max(10).optional(),
  notes: z.string().max(300).optional(),
}).superRefine((item, ctx) => {
  if (item.packaging === "pack" && !item.pack_quantity) {
    ctx.addIssue({
      code: "custom",
      path: ["pack_quantity"],
      message: "Informe pack_quantity quando packaging é pack.",
    });
  }
});

const BodySchema = z.object({
  agent: z.string().min(1).max(60),
  items: z.array(ItemSchema).min(1).max(100),
});

const normalize = (value) => value.trim().toLowerCase();

export const Route = createFileRoute("/api/promocoes")({
  server: {
    handlers: {
      POST: async ({ request, context }) => {
        const apiKey =
          secrets.get("PROMOCOES_API_KEY") || secrets.get("PROMOCAO-APY-KEY");
        if (!apiKey) {
          return Response.json(
            { error: "Chave de API não configurada no app." },
            { status: 503 },
          );
        }

        const sent = (request.headers.get("x-api-key") || "").trim();
        if (!sent || sent !== apiKey) {
          return Response.json({ error: "Chave de API inválida." }, { status: 401 });
        }

        const body = await request.json().catch(() => null);
        const parsed = BodySchema.safeParse(body);
        if (!parsed.success) {
          return Response.json(
            {
              error: "Corpo inválido.",
              details: parsed.error.issues.map(
                (issue) => `${issue.path.join(".") || "corpo"}: ${issue.message}`,
              ),
            },
            { status: 400 },
          );
        }

        const base44 = context.getBase44().asServiceRole;
        const stores = await base44.entities.Store.list();
        const byId = new Map(stores.map((store) => [store.id, store]));
        const byName = new Map(stores.map((store) => [normalize(store.name), store]));

        const agent = parsed.data.agent.trim();
        const records = [];
        const unknownStores = new Set();

        for (const item of parsed.data.items) {
          const store = item.store_id
            ? byId.get(item.store_id)
            : byName.get(normalize(item.store_name || ""));

          if (!store) {
            unknownStores.add(item.store_name || item.store_id || "?");
            continue;
          }

          const category = categoryFor(item.product_name, item.category);
          const isPack = item.packaging === "pack" && item.pack_quantity;
          const variant = [item.item_type?.trim(), isPack ? `pack ${item.pack_quantity}` : ""]
            .filter(Boolean)
            .join(" ");

          records.push({
            product_name: item.product_name.trim(),
            product_key: productKey(item.product_name, variant),
            brand: item.brand?.trim() || "",
            item_type: item.item_type?.trim() || "",
            packaging: isPack ? "pack" : "individual",
            pack_quantity: isPack ? item.pack_quantity : 0,
            category,
            subcategory: subcategoryFor(item.product_name, category),
            unit: item.unit?.trim() || "",
            store_id: store.id,
            store_name: store.name,
            price: item.price,
            offer_until: item.offer_until?.trim() || "",
            notes: item.notes?.trim() || "",
            status: "pendente",
            submitted_by_name: `Agente: ${agent}`,
          });
        }

        if (unknownStores.size) {
          return Response.json(
            {
              error: "Loja não encontrada. Cadastre a loja antes de enviar os itens.",
              stores: [...unknownStores],
            },
            { status: 400 },
          );
        }

        const monthStart = new Date();
        monthStart.setUTCDate(1);
        const monthStartISO = monthStart.toISOString().slice(0, 10);

        const perStore = new Map();
        for (const record of records) {
          perStore.set(record.store_id, (perStore.get(record.store_id) || 0) + 1);
        }

        const blocked = [];
        for (const [storeId, incoming] of perStore) {
          const store = byId.get(storeId);
          const limit = monthlyLimit(store);
          if (limit === null) continue;
          const used = await base44.entities.PriceCapture.count({
            store_id: storeId,
            created_date: { $gte: monthStartISO },
          });
          if (used + incoming > limit) {
            blocked.push({
              store_name: store.name,
              plan: planOf(store).label,
              monthly_limit: limit,
              used,
              sent: incoming,
            });
          }
        }

        if (blocked.length) {
          return Response.json(
            {
              error: "Limite mensal de ofertas do plano atingido.",
              stores: blocked,
            },
            { status: 429 },
          );
        }

        await base44.entities.PriceCapture.bulkCreate(records);

        return Response.json(
          {
            created: records.length,
            status: "pendente",
            product_keys: [...new Set(records.map((record) => record.product_key))],
            items: records.map((record) => ({
              product_name: record.product_name,
              product_key: record.product_key,
              store_id: record.store_id,
              store_name: record.store_name,
              price: record.price,
              packaging: record.packaging,
              pack_quantity: record.pack_quantity,
            })),
          },
          { status: 201 },
        );
      },
    },
  },
});