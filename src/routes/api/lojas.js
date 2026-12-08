import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { secrets } from "base44:runtime";
import { isSponsoredStore, isVerifiedStore, monthlyLimit, planOf } from "@/lib/plans";

const StoreSchema = z.object({
  name: z.string().min(2).max(120),
  type: z
    .enum(["supermercado", "farmacia", "acougue", "atacado", "outro"])
    .optional(),
  neighborhood: z.string().max(80).optional(),
  city: z.string().max(80).optional(),
  address: z.string().max(160).optional(),
});

const BodySchema = z.object({
  agent: z.string().min(1).max(60).optional(),
  stores: z.array(StoreSchema).min(1).max(100),
});

const normalize = (value) => value.trim().toLowerCase();

const formatStore = (store) => ({
  store_id: store.id,
  name: store.name,
  type: store.type || "supermercado",
  neighborhood: store.neighborhood || "",
  city: store.city || "",
  address: store.address || "",
  active: store.active !== false,
  plan: planOf(store).key,
  plan_label: planOf(store).label,
  plan_status: store.plan_status || "ativo",
  monthly_limit: monthlyLimit(store),
  verified: isVerifiedStore(store),
  sponsored_until: isSponsoredStore(store) ? store.sponsored_until : "",
});

function denied(request) {
  const apiKey = secrets.get("PROMOCOES_API_KEY") || secrets.get("PROMOCAO-APY-KEY");
  if (!apiKey) {
    return Response.json({ error: "Chave de API não configurada no app." }, { status: 503 });
  }

  const sent = (request.headers.get("x-api-key") || "").trim();
  if (!sent || sent !== apiKey) {
    return Response.json({ error: "Chave de API inválida." }, { status: 401 });
  }
  return null;
}

export const Route = createFileRoute("/api/lojas")({
  server: {
    handlers: {
      GET: async ({ request, context }) => {
        const blocked = denied(request);
        if (blocked) return blocked;

        const params = new URL(request.url).searchParams;
        const id = (params.get("id") || "").trim();
        const name = (params.get("name") || "").trim();
        const type = (params.get("type") || "").trim();
        const city = (params.get("city") || "").trim();

        const base44 = context.getBase44().asServiceRole;
        const all = await base44.entities.Store.list();

        let stores = all;
        if (id) stores = stores.filter((store) => store.id === id);
        if (name) stores = stores.filter((store) => normalize(store.name).includes(normalize(name)));
        if (type) stores = stores.filter((store) => store.type === type);
        if (city) stores = stores.filter((store) => normalize(store.city || "").includes(normalize(city)));

        stores = stores
          .sort((a, b) => String(a.name).localeCompare(String(b.name), "pt-BR"))
          .map(formatStore);

        if (id && !stores.length) {
          return Response.json({ error: "Loja não encontrada." }, { status: 404 });
        }

        return Response.json({ total: stores.length, stores });
      },
      POST: async ({ request, context }) => {
        const blocked = denied(request);
        if (blocked) return blocked;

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
        const existing = await base44.entities.Store.list();
        const byName = new Map(existing.map((store) => [normalize(store.name), store]));

        const results = [];
        const toCreate = [];
        const seen = new Set();

        for (const item of parsed.data.stores) {
          const key = normalize(item.name);
          const found = byName.get(key);
          if (found) {
            results.push({ name: found.name, store_id: found.id, status: "existente" });
            continue;
          }
          if (seen.has(key)) continue;
          seen.add(key);
          toCreate.push({
            name: item.name.trim(),
            type: item.type || "supermercado",
            neighborhood: item.neighborhood?.trim() || "",
            city: item.city?.trim() || "",
            address: item.address?.trim() || "",
            active: true,
          });
        }

        if (toCreate.length) {
          const created = await base44.entities.Store.bulkCreate(toCreate);
          for (const store of created) {
            results.push({ name: store.name, store_id: store.id, status: "criada" });
          }
        }

        return Response.json(
          {
            created: results.filter((item) => item.status === "criada").length,
            existing: results.filter((item) => item.status === "existente").length,
            stores: results,
          },
          { status: 201 },
        );
      },
    },
  },
});