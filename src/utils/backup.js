const BACKUP_KEYS = [
  'cuentalasperras_monthly_bills',
  'cuentalasperras_shopping_list',
  'cuentalasperras_price_history',
  'cuentalasperras_image_history',
  'cuentalasperras_budgets',
  'cuentalasperras_savings_goals',
  'cuentalasperras_shopping_tickets',
  'cuentalasperras_theme',
  'cuentalasperras_custom_rules'
];

export function exportBackup() {
  const data = {};
  BACKUP_KEYS.forEach((key) => {
    const raw = localStorage.getItem(key);
    if (raw !== null) {
      try {
        data[key] = JSON.parse(raw);
      } catch {
        data[key] = raw;
      }
    }
  });

  const payload = {
    app: 'CuentaLasPerras',
    version: 1,
    exportedAt: new Date().toISOString(),
    data
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json'
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const dateStr = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `cuentalasperras-backup-${dateStr}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function importBackup(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('No se pudo leer el archivo.'));
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        const data = parsed?.data || parsed;

        if (!data || typeof data !== 'object') {
          reject(new Error('El archivo no tiene un formato de copia válido.'));
          return;
        }

        BACKUP_KEYS.forEach((key) => {
          if (data[key] !== undefined) {
            localStorage.setItem(key, JSON.stringify(data[key]));
          }
        });

        resolve(true);
      } catch {
        reject(new Error('El archivo JSON está dañado o no es válido.'));
      }
    };
    reader.readAsText(file);
  });
}