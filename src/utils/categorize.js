export const CATEGORIES = [
  'Ingresos',
  'Vivienda',
  'Supermercado',
  'Transporte',
  'Ocio y Restauración',
  'Suscripciones',
  'Suministros',
  'Salud',
  'Compras',
  'Otros'
];

const RULES = {
  Ingresos: ['nómina', 'nomina', 'ingreso', 'transferencia recibida', 'salario'],
  Vivienda: ['alquiler', 'hipoteca', 'comunidad'],
  Supermercado: ['mercadona', 'carrefour', 'lidl', 'aldi', 'dia', 'eroski', 'alcampo', 'consum'],
  Transporte: ['repsol', 'cepsa', 'bp', 'gasolinera', 'uber', 'cabify', 'renfe', 'metro', 'bus', 'parking'],
  'Ocio y Restauración': ['bar', 'restaurante', 'cena', 'sushi', 'mc donalds', 'burger', 'cerveza', 'cafetería', 'cafe', 'cine'],
  Suscripciones: ['netflix', 'spotify', 'hbo', 'disney', 'amazon prime', 'youtube', 'gimnasio', 'fit'],
  Suministros: ['iberdrola', 'endesa', 'naturgy', 'luz', 'agua', 'gas', 'movistar', 'digi', 'orange', 'vodafone'],
  Salud: ['farmacia', 'dentista', 'médico', 'clinica', 'hospital'],
  Compras: ['amazon', 'zara', 'ikea', 'aliexpress', 'pccomponentes', 'decathlon']
};

export function categorizeTransaction(concept, amount) {
  if (amount > 0) return 'Ingresos';

  const normalized = (concept || '').toLowerCase();

  for (const [category, keywords] of Object.entries(RULES)) {
    if (category === 'Ingresos') continue;
    if (keywords.some((kw) => normalized.includes(kw))) {
      return category;
    }
  }

  return 'Otros';
}
export const RULES_KEY = 'cuentalasperras_custom_rules';

export function getCustomRules() {
  try {
    const saved = localStorage.getItem(RULES_KEY);
    return saved ? JSON.parse(saved) : {};
  } catch {
    return {};
  }
}

export function saveCustomRule(concept, category) {
  if (!concept || !category) return;
  const key = concept.toLowerCase().trim();
  const rules = getCustomRules();
  rules[key] = category;
  localStorage.setItem(RULES_KEY, JSON.stringify(rules));
}

export function applyCustomRules(transactions) {
  const rules = getCustomRules();
  if (Object.keys(rules).length === 0) return transactions;

  return transactions.map((t) => {
    const conceptLower = (t.concept || '').toLowerCase();
    for (const [pattern, cat] of Object.entries(rules)) {
      if (conceptLower.includes(pattern)) {
        return { ...t, category: cat };
      }
    }
    return t;
  });
}