export const CATEGORIES = [
  { key: "hortifruti", label: "Hortifruti" },
  { key: "carnes", label: "Carnes e aves" },
  { key: "frios_laticinios", label: "Frios e laticínios" },
  { key: "padaria", label: "Padaria" },
  { key: "mercearia", label: "Mercearia" },
  { key: "bebidas", label: "Bebidas" },
  { key: "congelados", label: "Congelados" },
  { key: "limpeza", label: "Limpeza" },
  { key: "higiene", label: "Higiene e beleza" },
  { key: "bebe", label: "Bebê" },
  { key: "pet", label: "Pet" },
  { key: "farmacia", label: "Farmácia" },
  { key: "outros", label: "Outros" },
];

export const CATEGORY_LABEL = Object.fromEntries(CATEGORIES.map((item) => [item.key, item.label]));

const KEYWORDS = {
  frios_laticinios: [
    "leite", "queijo", "iogurte", "manteiga", "requeijao", "mussarela", "presunto",
    "ricota", "cream cheese", "nata", "creme de leite", "danone",
  ],
  mercearia: [
    "arroz", "feijao", "acucar", "oleo", "cafe", "macarrao", "farinha", "sal", "molho",
    "extrato", "atum", "milho", "ervilha", "azeite", "biscoito", "bolacha", "achocolatado",
  ],
  bebidas: [
    "refrigerante", "cerveja", "suco", "agua", "vinho", "energetico", "cha", "coca",
    "guarana", "espumante", "vodka", "whisky",
  ],
  hortifruti: [
    "tomate", "banana", "alface", "maca", "batata", "cebola", "laranja", "limao", "cenoura",
    "abacaxi", "mamao", "uva", "morango", "couve", "brocolis",
  ],
  carnes: [
    "carne", "frango", "picanha", "linguica", "peixe", "file", "costela", "salsicha",
    "bacon", "alcatra", "coxa", "sobrecoxa", "tilapia", "camarao",
  ],
  padaria: ["pao", "bolo", "croissant", "rosquinha", "sonho", "baguete"],
  congelados: ["sorvete", "pizza congelada", "nuggets", "hamburguer", "batata frita congelada"],
  limpeza: [
    "sabao", "detergente", "amaciante", "desinfetante", "agua sanitaria", "multiuso",
    "limpa vidro", "saco de lixo", "esponja",
  ],
  higiene: [
    "sabonete", "shampoo", "condicionador", "creme dental", "pasta de dente", "absorvente",
    "papel higienico", "desodorante", "fralda", "escova de dente", "hidratante",
  ],
  bebe: ["fralda", "mamadeira", "papinha", "leite em po infantil", "chupeta"],
  pet: ["racao", "petisco", "areia para gato", "sache"],
  farmacia: ["dipirona", "remedio", "xarope", "analgesico", "protetor solar", "vitamina"],
};

const SUBCATEGORY_RULES = {
  frios_laticinios: [
    {
      key: "leite_longevidade",
      label: "Leite longa vida",
      keywords: [
        "leite longa vida", "leite uht", "leite integral", "leite desnatado",
        "leite semidesnatado", "leite tipo a", "leite tipo b",
      ],
    },
  ],
};

/** Termos que são leite, mas não leite longa vida. */
const MILK_EXCLUDES = [
  "condensado", "em po", "coco", "fermentado", "creme de leite", "achocolatado",
  "sobremesa", "bebida lactea", "chocolate", "pao", "panettone", "bolo", "doce de leite",
  "biscoito", "bolacha",
];

export const SUBCATEGORY_LABEL = Object.fromEntries(
  Object.entries(SUBCATEGORY_RULES).map(([category, rules]) => [
    category,
    Object.fromEntries(rules.map((rule) => [rule.key, rule.label])),
  ]),
);

const normalize = (value) =>
  String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

/** Categoria explícita, ou deduzida pelo nome do produto. */
export function categoryFor(productName, explicit) {
  if (explicit && CATEGORY_LABEL[explicit]) return explicit;

  const name = normalize(productName);
  if (!name) return "outros";

  let best = null;
  let bestLength = 0;
  for (const [key, words] of Object.entries(KEYWORDS)) {
    for (const word of words) {
      if (name.includes(word) && word.length > bestLength) {
        best = key;
        bestLength = word.length;
      }
    }
  }
  return best || "outros";
}

/** Subcategoria deduzida pelo nome do produto dentro da categoria. */
export function subcategoryFor(productName, category) {
  const rules = SUBCATEGORY_RULES[category];
  if (!rules) return "";

  const name = normalize(productName);
  if (!name) return "";

  for (const rule of rules) {
    if (rule.keywords.some((word) => name.includes(word))) return rule.key;
  }
  if (/\bleite\b/.test(name) && !MILK_EXCLUDES.some((word) => name.includes(word))) {
    return "leite_longevidade";
  }
  return "";
}