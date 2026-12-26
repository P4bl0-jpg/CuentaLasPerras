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