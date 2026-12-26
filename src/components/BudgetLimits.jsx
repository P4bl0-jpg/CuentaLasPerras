import { useState, useEffect, useMemo } from 'react';
import { Target, AlertTriangle, Calendar } from 'lucide-react';

const BUDGETS_KEY = 'cuentalasperras_budgets';

const DEFAULT_CATEGORIES = [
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

export default function BudgetLimits({ transactions }) {
  const [budgets, setBudgets] = useState(() => {
    try {
      const saved = localStorage.getItem(BUDGETS_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // Extrae los meses disponibles del CSV (ej: "2026-12")
  const availableMonths = useMemo(() => {
    const map = {};
    transactions.forEach((t) => {
      if (!t.date) return;
      const d = new Date(t.date);
      if (isNaN(d.getTime())) return;
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      if (!map[key]) {
        map[key] = d.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
      }
    });
    return Object.entries(map).sort((a, b) => b[0].localeCompare(a[0])); // más reciente primero
  }, [transactions]);

  const [selectedMonth, setSelectedMonth] = useState('');

  // Selecciona automáticamente el último mes disponible cuando cambia el CSV
  useEffect(() => {
    if (availableMonths.length > 0 && !availableMonths.some(([k]) => k === selectedMonth)) {
      setSelectedMonth(availableMonths[0][0]);
    }
  }, [availableMonths, selectedMonth]);

  useEffect(() => {
    localStorage.setItem(BUDGETS_KEY, JSON.stringify(budgets));
  }, [budgets]);

  // Suma solo los gastos del mes seleccionado
  const spentByCategory = useMemo(() => {
    const totals = {};
    transactions.forEach((t) => {
      const amount = Number(t.amount) || 0;
      if (amount >= 0) return; // solo gastos

      if (selectedMonth && selectedMonth !== 'all') {
        const d = new Date(t.date);
        if (isNaN(d.getTime())) return;
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        if (key !== selectedMonth) return;
      }

      const cat = t.category || 'Otros';
      totals[cat] = (totals[cat] || 0) + Math.abs(amount);
    });
    return totals;
  }, [transactions, selectedMonth]);

  const handleLimitChange = (cat, value) => {
    const num = value === '' ? 0 : Math.max(0, parseFloat(value) || 0);
    setBudgets((prev) => ({ ...prev, [cat]: num }));
  };

  // Junta categorías por defecto con cualquiera extra que traiga el CSV
  const categories = useMemo(() => {
    const set = new Set([...DEFAULT_CATEGORIES, ...Object.keys(spentByCategory)]);
    return Array.from(set);
  }, [spentByCategory]);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="font-semibold text-slate-100 flex items-center gap-2">
            <Target className="w-5 h-5 text-emerald-400" />
            Presupuesto mensual por categoría
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Fija tu tope mensual (0 = sin límite). Se guarda automáticamente en tu navegador.
          </p>
        </div>

        {availableMonths.length > 0 && (
          <div className="flex items-center gap-2 shrink-0">
            <Calendar className="w-4 h-4 text-slate-400" />
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="bg-slate-950 border border-slate-700 text-slate-200 rounded-xl px-3 py-1.5 text-sm capitalize focus:outline-none focus:border-emerald-500"
            >
              {availableMonths.map(([key, label]) => (
                <option key={key} value={key} className="capitalize">
                  {label}
                </option>
              ))}
              <option value="all">Todos los meses (total)</option>
            </select>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {categories.map((cat) => {
          const spent = spentByCategory[cat] || 0;
          const limit = budgets[cat] || 0;
          const over = limit > 0 && spent > limit;
          const pct = limit > 0 ? Math.min(100, (spent / limit) * 100) : 0;

          return (
            <div
              key={cat}
              className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="font-medium text-slate-100">{cat}</span>
                <label className="flex items-center gap-2 text-xs text-slate-400">
                  Tope:
                  <input
                    type="number"
                    min="0"
                    value={limit === 0 ? '' : limit}
                    placeholder="0"
                    onChange={(e) => handleLimitChange(cat, e.target.value)}
                    className="w-20 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-right text-slate-100 focus:outline-none focus:border-emerald-500"
                  />
                  €
                </label>
              </div>

              {limit > 0 && (
                <>
                  <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        over ? 'bg-rose-500' : pct > 80 ? 'bg-amber-400' : 'bg-emerald-500'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">
                      Gastado: <strong className="text-slate-200">{spent.toFixed(2)} €</strong> de{' '}
                      {limit.toFixed(2)} €
                    </span>
                    {over ? (
                      <span className="text-rose-400 flex items-center gap-1 font-medium">
                        <AlertTriangle className="w-3.5 h-3.5" />+{(spent - limit).toFixed(2)} €
                      </span>
                    ) : (
                      <span className="text-emerald-400 font-medium">
                        Te quedan {(limit - spent).toFixed(2)} €
                      </span>
                    )}
                  </div>
                </>
              )}

              {limit === 0 && (
                <p className="text-xs text-slate-400">
                  Gastado este mes: <strong className="text-slate-200">{spent.toFixed(2)} €</strong>
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}