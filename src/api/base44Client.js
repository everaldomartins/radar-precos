// Modo local: sem Base44. O cliente lê os JSON em src/data/ mantendo a mesma
// interface que as telas já usam. Ver src/lib/local-client.js.
import { localClient } from "@/lib/local-client";

export const base44 = localClient;
