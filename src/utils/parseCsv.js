import Papa from 'papaparse';
import { categorizeTransaction } from './categorize';

function parseAmount(raw) {
  if (typeof raw === 'number') return raw;
  if (!raw) return 0;
  let cleaned = String(raw).replace(/[€$\s]/g, '');
  // Si tiene coma y punto, asumimos formato europeo (1.234,56)
  if (cleaned.includes(',') && cleaned.includes('.')) {
    cleaned = cleaned.replace(/\./g, '').replace(',', '.');
  } else if (cleaned.includes(',')) {
    cleaned = cleaned.replace(',', '.');
  }
  const num = parseFloat(cleaned);
  return isNaN(num) ? 0 : num;
}

export function parseCsvFile(fileOrText, isUrl = false) {
  return new Promise((resolve, reject) => {
    Papa.parse(fileOrText, {
      header: true,
      skipEmptyLines: true,
      download: isUrl,
      complete: (results) => {
        const rows = results.data.map((row, index) => {
          const keys = Object.keys(row);
          const dateKey = keys.find((k) => /fecha|date/i.test(k)) || keys[0];
          const conceptKey = keys.find((k) => /concepto|descrip|detalle|merchant/i.test(k)) || keys[1];
          const amountKey = keys.find((k) => /importe|cantidad|monto|amount/i.test(k)) || keys[2];

          const date = (row[dateKey] || '').trim();
          const concept = (row[conceptKey] || 'Sin concepto').trim();
          const amount = parseAmount(row[amountKey]);
          const category = categorizeTransaction(concept, amount);

          return {
            id: `${date}-${index}`,
            date,
            concept,
            amount,
            category
          };
        });

        resolve(rows.filter((r) => r.date || r.concept));
      },
      error: (err) => reject(err)
    });
  });
}