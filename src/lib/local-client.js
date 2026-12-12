// Cliente local que substitui o @base44/sdk: mesma superfície usada pelo app
// (entities/auth/integrations/asServiceRole), mas lendo arquivos JSON em
// src/data/. No servidor local, escrita persiste de volta nos JSON.
// Para trocar a amostra pela carga completa, substitua os JSON.
import storesData from "@/data/stores.json";
import promocoesData from "@/data/promocoes.json";
import folhetosData from "@/data/folhetos.json";

const LOCAL_USER = {
  id: "local-curador",
  email: "curador@localhost",
  full_name: "Curador local",
  role: "admin",
  is_curator: true,
};

// Persistência: no servidor (dev local), cada escrita grava o JSON de volta
// em src/data/. No navegador, fica só em memória e o servidor é a fonte.
const isServer = typeof window === "undefined";
const FILES = { Store: "stores.json", PriceCapture: "promocoes.json", Flyer: "folhetos.json" };

async function dataDir(fs, path) {
  if (process.env.LOCAL_DATA_DIR) return process.env.LOCAL_DATA_DIR;
  let dir = process.cwd();
  for (let i = 0; i < 8; i++) {
    if (fs.existsSync(path.join(dir, "package.json"))) return path.join(dir, "src", "data");
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return path.join(process.cwd(), "src", "data");
}

let fsMod = null;
let pathMod = null;
async function persist(name) {
  if (!FILES[name]) return;
  if (!isServer) {
    // Escrita feita no navegador: manda a coleção para o servidor gravar.
    try {
      await fetch("/api/local-db", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ entity: name, rows: db[name] }),
      });
    } catch (error) {
      console.error(`[local-db] falha ao persistir ${FILES[name]}:`, error);
    }
    return;
  }
  try {
    fsMod ??= await import("node:fs");
    pathMod ??= await import("node:path");
    const dir = await dataDir(fsMod, pathMod);
    const { pathToFileURL } = await import("node:url");
    fsMod.mkdirSync(pathToFileURL(dir), { recursive: true });
    const file = pathMod.join(dir, FILES[name]);
    const tmp = `${file}.tmp`;
    fsMod.writeFileSync(pathToFileURL(tmp), JSON.stringify(db[name], null, 2) + "\n", "utf8");
    fsMod.renameSync(pathToFileURL(tmp), pathToFileURL(file));
  } catch (error) {
    console.error(`[local-db] falha ao persistir ${FILES[name]}:`, error);
  }
}

const db = {
  Store: structuredClone(storesData),
  PriceCapture: structuredClone(promocoesData).map((item) => ({
    ...item,
    offer_until: item.offer_until ?? "",
  })),
  Flyer: structuredClone(folhetosData),
  User: [LOCAL_USER],
};

let seq = 10000;
const nextId = (prefix) => `${prefix}-local-${++seq}`;

function matchValue(value, cond) {
  if (cond && typeof cond === "object" && !Array.isArray(cond)) {
    if ("$gte" in cond) return value != null && value >= cond.$gte;
    if ("$lte" in cond) return value != null && value <= cond.$lte;
    if ("$in" in cond) return cond.$in.includes(value);
    if ("$exists" in cond) return cond.$exists ? value !== undefined : value === undefined;
    return false;
  }
  return value === cond;
}

function matches(item, query = {}) {
  return Object.entries(query).every(([key, cond]) => {
    if (key === "$or") return cond.some((sub) => matches(item, sub));
    if (key === "$and") return cond.every((sub) => matches(item, sub));
    return matchValue(item[key], cond);
  });
}

function applyOptions(items, { sort, limit } = {}) {
  let out = [...items];
  if (sort) {
    const desc = sort.startsWith("-");
    const field = desc ? sort.slice(1) : sort;
    out.sort((a, b) => {
      const va = a[field] ?? "";
      const vb = b[field] ?? "";
      return (va < vb ? -1 : va > vb ? 1 : 0) * (desc ? -1 : 1);
    });
  }
  if (limit) out = out.slice(0, limit);
  return out;
}

function entityApi(name) {
  const rows = () => db[name];
  return {
    async list(options) {
      const items = applyOptions(rows(), options);
      return { items, total: items.length };
    },
    async filter(query = {}, options) {
      const items = applyOptions(rows().filter((item) => matches(item, query)), options);
      return { items, total: items.length };
    },
    async count(query = {}) {
      return rows().filter((item) => matches(item, query)).length;
    },
    async get(id) {
      const item = rows().find((row) => row.id === id);
      if (!item) throw Object.assign(new Error("Não encontrado"), { status: 404 });
      return item;
    },
    async create(data) {
      const item = { id: nextId(name.toLowerCase()), created_date: new Date().toISOString(), ...data };
      rows().push(item);
      await persist(name);
      return item;
    },
    async bulkCreate(list) {
      const created = [];
      for (const data of list) created.push(await this.create(data));
      return created;
    },
    async update(id, data) {
      const item = await this.get(id);
      Object.assign(item, data);
      await persist(name);
      return item;
    },
    async delete(id) {
      const idx = rows().findIndex((row) => row.id === id);
      if (idx >= 0) rows().splice(idx, 1);
      if (idx >= 0) await persist(name);
      return { deleted: idx >= 0 };
    },
  };
}

const entities = {
  Store: entityApi("Store"),
  PriceCapture: entityApi("PriceCapture"),
  Flyer: entityApi("Flyer"),
  User: entityApi("User"),
};

const notSupported = async () => {
  throw new Error("Operação não disponível no modo local (sem Base44).");
};

export const localClient = {
  entities,
  asServiceRole: { entities },
  auth: {
    hasToken: () => true,
    me: async () => LOCAL_USER,
    setToken: () => {},
    logout: () => {},
    redirectToLogin: () => {},
    loginWithProvider: notSupported,
    register: notSupported,
    verifyOtp: notSupported,
    resendOtp: notSupported,
    resetPassword: notSupported,
    resetPasswordRequest: notSupported,
  },
  integrations: {
    Core: {
      UploadPublicFile: notSupported,
      UploadPrivateFile: notSupported,
      CreateFileSignedUrl: notSupported,
    },
  },
  mcp: {
    getConsentInfo: notSupported,
    respondToConsent: notSupported,
  },
};
