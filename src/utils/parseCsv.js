import Papa from 'papaparse';
import { categorizeTransaction } from './categorize';

const MAPPING_KEY = 'cuentalasperras_csv_mapping';

export function getSavedMapping() {
  try {
    const saved = localStorage.getItem(MAPPING_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

export function saveMapping(mapping) {
  localStorage.setItem(MAPPING_KEY, JSON.stringify(mapping));
}

function parseAmount(raw) {
  if (raw === undefined || raw === null || raw === '') return 0;
  let str = String(raw).trim().replace(/[€$£\s]/g, '');
  // Formato europeo: 1.234,56 -> 1234.56
  if (str.includes(',') && str.includes('.')) {
    if (str.lastIndexOf(',') > str.lastIndexOf('.')) {
      str = str.replace(/\./g, '').replace(',', '.');
    } else {
      str = str.replace(/,/g, '');
    }
  } else if (str.includes(',')) {
    str = str.replace(',', '.');
  }
  const num = parseFloat(str);
  return isNaN(num) ? 0 : num;
}

export function guessColumns(headers = []) {
  const find = (keywords) =>
    headers.find((h) => keywords.some((k) => h.toLowerCase().includes(k))) || '';

  return {
    date: find(['fecha', 'date', 'f. valor', 'f. operación']),
    concept: find(['concepto', 'descripción', 'descripcion', 'description', 'detalle', 'movimiento']),
    amount: find(['importe', 'cantidad', 'amount', 'monto', 'euros', 'valor'])
  };
}

export function readRawCsv(input, isUrl = false) {
  return new Promise((resolve, reject) => {
    Papa.parse(input, {
      download: isUrl,
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const headers = results.meta?.fields || [];
        resolve({ headers, rows: results.data || [] });
      },
      error: (err) => reject(err)
    });
  });
}

export function applyMappingToRows(rows, mapping) {
  return rows
    .map((row, idx) => {
      const date = String(row[mapping.date] ?? '').trim();
      const concept = String(row[mapping.concept] ?? '').trim();
      const amount = parseAmount(row[mapping.amount]);

      if (!concept && amount === 0) return null;

      return {
        id: `${Date.now()}-${idx}`,
        date: date || '—',
        concept: concept || 'Sin concepto',
        amount,
        category: categorizeTransaction(concept, amount)
      };
    })
    .filter(Boolean);
}

// Compatibilidad directa para el botón de datos de prueba
export async function parseCsvFile(input, isUrl = false) {
  const { headers, rows } = await readRawCsv(input, isUrl);
  const guessed = guessColumns(headers);
  return applyMappingToRows(rows, guessed);
}