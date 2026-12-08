export const PLAN_ORDER = ["gratis", "pro", "premium"];

export const PLANS = {
  gratis: {
    key: "gratis",
    label: "Grátis",
    price: 0,
    limit: 20,
    verified: false,
    sponsored: false,
    tagline: "Para conhecer a plataforma",
    features: [
      "20 ofertas por mês via API",
      "Loja listada no diretório",
      "Preços no ranking após validação",
    ],
  },
  pro: {
    key: "pro",
    label: "Pro",
    price: 149,
    limit: 500,
    verified: true,
    sponsored: false,
    tagline: "Para quem atualiza preço toda semana",
    features: [
      "500 ofertas por mês via API",
      "Selo de loja verificada no ranking",
      "Relatório mensal de posição de preço",
    ],
  },
  premium: {
    key: "premium",
    label: "Premium",
    price: 349,
    limit: null,
    verified: true,
    sponsored: true,
    tagline: "Para aparecer primeiro",
    features: [
      "Ofertas ilimitadas via API",
      "Selo de loja verificada no ranking",
      "Destaque patrocinado no ranking",
      "Relatório mensal de posição de preço",
    ],
  },
};

export const PLAN_LIST = PLAN_ORDER.map((key) => PLANS[key]);

export const PLAN_STATUS_LABEL = {
  ativo: "ativo",
  pendente: "aguardando pagamento",
  cancelado: "cancelado",
};

export const planOf = (store) => PLANS[store?.plan] || PLANS.gratis;

export const planIsActive = (store) => (store?.plan_status || "ativo") === "ativo";

/** Limite mensal de ofertas; `null` = ilimitado. Plano inativo cai para o limite grátis. */
export const monthlyLimit = (store) =>
  planIsActive(store) ? planOf(store).limit : PLANS.gratis.limit;

export const isVerifiedStore = (store) => planIsActive(store) && planOf(store).verified;

/** Destaque patrocinado só vale com plano premium ativo e data de término no futuro. */
export const isSponsoredStore = (store, today) => {
  if (!planIsActive(store) || !planOf(store).sponsored) return false;
  if (!store?.sponsored_until) return false;
  const reference = today || new Date().toISOString().slice(0, 10);
  return store.sponsored_until >= reference;
};