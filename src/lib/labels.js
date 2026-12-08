export const STORE_TYPES = [
  { value: "supermercado", label: "Supermercado" },
  { value: "farmacia", label: "Farmácia" },
  { value: "acougue", label: "Açougue" },
  { value: "atacado", label: "Atacado" },
  { value: "outro", label: "Outro" },
];

export const STORE_TYPE_LABEL = STORE_TYPES.reduce((acc, item) => {
  acc[item.value] = item.label;
  return acc;
}, {});

export const CAPTURE_STATUS = [
  { value: "pendente", label: "Pendente" },
  { value: "aprovado", label: "Aprovado" },
  { value: "rejeitado", label: "Rejeitado" },
];