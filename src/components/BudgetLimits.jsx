import { useState, useEffect } from 'react';
import { Target, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { CATEGORIES } from '../utils/categorize';

const BUDGETS_KEY = 'cuentalasperras_budgets';
const EXPENSE_CATEGORIES = CATEGORIES.filter((c) => c !== 'Ingresos');

export default function BudgetLimits({ transactions }) {
  const [budgets, setBudgets] = useState(() => {
    const saved = localStorage.getItem(BUDGETS_KEY);
    return saved
      ? JSON.parse(saved)
      : {
          Supermercado: 250,
          Ocio: 100,
          Restaurantes: 120,
          Transporte: 60
        };
  });

  useEffect(() => {
    localStorage.setItem(BUDGETS_KEY, JSON.stringify(budgets));
  }, [budgets]);

  // Calcular gasto real por categoría desde las transacciones del CSV
  const spentByCategory = transactions.reduce((acc, t) => {
    if (t.amount < 0) {
      const cat = t.category || 'Otros';
      acc[cat] = (acc[cat] || 0) + Math.abs(t.amount);
    }
    return acc;
  }, {});

  const handleLimitChange = (cat, value) => {
    const num = parseFloat(value.replace(',', '.'));
    setBudgets((prev) => ({
      ...prev,
      [cat]: isNaN(num) || num < 0 ? 0 : num
    }));
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="font-semibold flex items-center gap-2">
            <Target className="w-5 h-5 text-emerald-400" />
            Presupuesto mensual por categoría
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Fija tu tope mensual (0 = sin límite). Se guarda automáticamente en tu navegador.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {EXPENSE_CATEGORIES.map((cat) => {
          const limit = budgets[cat] || 0;
          const spent = spentByCategory[cat] || 0;
          const pct = limit > 0 ? (spent / limit) * 100 : 0;
          const clampedPct = Math.min(pct, 100);

          let barColor = 'bg-emerald-500';
          let textColor = 'text-emerald-400';
          if (pct >= 100) {
            barColor = 'bg-rose-500';
            textColor = 'text-rose-400';
          } else if (pct >= 75) {
            barColor = 'bg-amber-500';
            textColor = 'text-amber-400';
          }

          return (
            <div
              key={cat}
              className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="font-medium text-sm text-slate-200">{cat}</span>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs text-slate-400">Tope:</span>
                  <input
                    type="text"
                    value={budgets[cat] ?? ''}
                    placeholder="0"
                    onChange={(e) => handleLimitChange(cat, e.target.value)}
                    className="w-20 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-xs text-right text-slate-100 focus:outline-none focus:border-emerald-500"
                  />
                  <span className="text-xs text-slate-400">€</span>
                </div>
              </div>

              {limit > 0 ? (
                <>
                  <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                      style={{ width: `${clampedPct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">
                      Gastado: <strong className="text-slate-200">{spent.toFixed(2)} €</strong> de {limit.toFixed(2)} €
                    </span>
                    <span className={`font-medium flex items-center gap-1 ${textColor}`}>
                      {pct >= 100 ? (
                        <>
                          <AlertTriangle className="w-3.5 h-3.5" />
                          +{(spent - limit).toFixed(2)} €
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {pct.toFixed(0)}%
                        </>
                      )}
                    </span>
                  </div>
                </>
              ) : (
                <p className="text-xs text-slate-500">
                  Gastado: {spent.toFixed(2)} € · Sin tope fijado
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}