import { createFileRoute } from "@tanstack/react-router";

// Persistência local: recebe a coleção inteira do cliente (navegador) e
// grava no arquivo JSON correspondente em src/data/. Só faz sentido no
// dev local; em produção esta rota não deve ser exposta.
const FILES = { Store: "stores.json", PriceCapture: "promocoes.json", Flyer: "folhetos.json" };

export const Route = createFileRoute("/api/local-db")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { entity, rows } = await request.json().catch(() => ({}));
        const file = FILES[entity];
        if (!file || !Array.isArray(rows)) {
          return Response.json({ error: "Entidade ou dados inválidos." }, { status: 400 });
        }
        const fs = await import("node:fs");
        const path = await import("node:path");
        let dir = process.env.LOCAL_DATA_DIR;
        if (!dir) {
          let cur = process.cwd();
          for (let i = 0; i < 8; i++) {
            if (fs.existsSync(path.join(cur, "package.json"))) { dir = path.join(cur, "src", "data"); break; }
            const parent = path.dirname(cur);
            if (parent === cur) break;
            cur = parent;
          }
          dir ??= path.join(process.cwd(), "src", "data");
        }
        const { pathToFileURL } = await import("node:url");
        fs.mkdirSync(pathToFileURL(dir), { recursive: true });
        const target = path.join(dir, file);
        const tmp = `${target}.tmp`;
        fs.writeFileSync(pathToFileURL(tmp), JSON.stringify(rows, null, 2) + "\n", "utf8");
        fs.renameSync(pathToFileURL(tmp), pathToFileURL(target));
        return Response.json({ ok: true, entity, total: rows.length });
      },
    },
  },
});
