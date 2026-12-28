import { useMemo } from 'react';
import { Repeat, AlertCircle } from 'lucide-react';

function parseDateSafe(raw) {
  if (!raw) return null;
  if (raw instanceof Date && !isNaN(raw.getTime())) return raw;

  const str = String(raw).trim();
  // Formato YYYY-MM-DD o YYYY/MM/DD
  const isoMatch = str.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
  if (isoMatch) {
    const [, y, m, d] = isoMatch;
    return new Date(Number(y), Number(m) - 1, Number(d));
  }

  // Formato DD/MM/YYYY o DD-MM-YYYY
  const esMatch = str.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})/);
  if (esMatch) {
    const [, d, m, y] = esMatch;
    return new Date(Number(y), Number(m) - 1, Number(d));
  }

  const fallback = new Date(str);
  return isNaN(fallback.getTime()) ? null : fallback;
}

function parseAmountSafe(raw) {
  if (typeof raw === 'number') return raw;
  if (!raw) return NaN;
  const cleaned = String(raw)
    .replace(/[€$\s]/g, '')
    .replace(/\.(?=\d{3}(?:[,.]|$))/g, '')
    .replace(',', '.');
  return Number(cleaned);
}

export default function RecurringAndDuplicates({ transactions }) {
  const { duplicates, recurring, monthlyTotal } = useMemo(() => {
    const expenses = (transactions || [])
      .map((t, idx) => {
        const rawAmount = t.amount ?? t.importe ?? t.Importe ?? t.valor;
        const rawConcept =
          t.concept ?? t.description ?? t.descripcion ?? t['Descripción'] ?? '';
        const rawDate =
          t.date ?? t.fecha ?? t['Fecha Operación'] ?? t['Fecha'] ?? '';

        const numAmount = parseAmountSafe(rawAmount);
        const dateObj = parseDateSafe(rawDate);

        return {
          id: t.id ?? idx,
          concept: String(rawConcept).trim(),
          cleanConcept: String(rawConcept).trim().toLowerCase(),
          amount: numAmount,
          absAmount: Math.abs(numAmount),
          date: String(rawDate).trim(),
          dateObj
        };
      })
      .filter(
        (t) =>
          !isNaN(t.amount) &&
          t.amount < 0 &&
          t.cleanConcept.length > 0 &&
          t.dateObj !== null
      )
      .sort((a, b) => a.dateObj - b.dateObj);

    // 1. Posibles cargos duplicados (mismo concepto, mismo importe y <= 3 días de diferencia)
    const foundDuplicates = [];
    for (let i = 0; i < expenses.length; i++) {
      for (let j = i + 1; j < expenses.length; j++) {
        const a = expenses[i];
        const b = expenses[j];
        const diffDays = Math.abs(b.dateObj - a.dateObj) / (1000 * 60 * 60 * 24);
        if (diffDays > 3) break;

        if (
          a.cleanConcept === b.cleanConcept &&
          Math.abs(a.absAmount - b.absAmount) < 0.01
        ) {
          foundDuplicates.push({
            id: `${a.id}-${b.id}`,
            concept: a.concept,
            amount: a.absAmount,
            dateA: a.date,
            dateB: b.date,
            diffDays: Math.round(diffDays)
          });
        }
      }
    }

    // 2. Suscripciones y gastos fijos (mismo concepto en >= 2 meses distintos)
    const byConcept = {};
    expenses.forEach((t) => {
      const monthKey = `${t.dateObj.getFullYear()}-${String(
        t.dateObj.getMonth() + 1
      ).padStart(2, '0')}`;
      if (!byConcept[t.cleanConcept]) {
        byConcept[t.cleanConcept] = {
          concept: t.concept,
          months: new Set(),
          amounts: []
        };
      }
      byConcept[t.cleanConcept].months.add(monthKey);
      byConcept[t.cleanConcept].amounts.push(t.absAmount);
    });

    const foundRecurring = Object.values(byConcept)
      .filter((item) => item.months.size >= 2)
      .map((item) => {
        const avg =
          item.amounts.reduce((acc, v) => acc + v, 0) / item.amounts.length;
        const max = Math.max(...item.amounts);
        const min = Math.min(...item.amounts);
        return {
          concept: item.concept,
          monthsCount: item.months.size,
          avgAmount: avg,
          isFixed: max - min < 2
        };
      })
      .filter((item) => item.isFixed)
      .sort((a, b) => b.avgAmount - a.avgAmount);

    const totalMonthly = foundRecurring.reduce(
      (acc, item) => acc + item.avgAmount,
      0
    );

    return {
      duplicates: foundDuplicates,
      recurring: foundRecurring,
      monthlyTotal: totalMonthly
    };
  }, [transactions]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {/* Posibles cargos duplicados */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
        <h3 className="font-semibold text-slate-100 flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-rose-400" />
          Posibles cargos duplicados ({duplicates.length})
        </h3>

        {duplicates.length === 0 ? (
          <p className="text-sm text-slate-400 py-4 text-center">
            Todo limpio. No se han detectado cargos repetidos en fechas cercanas.
          </p>
        ) : (
          <div className="divide-y divide-slate-800/70 max-h-64 overflow-y-auto pr-1">
            {duplicates.map((d) => (
              <div
                key={d.id}
                className="py-2.5 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-200 truncate">
                    {d.concept}
                  </p>
                  <p className="text-xs text-slate-400">
                    {d.dateA} y {d.dateB} (
                    {d.diffDays === 0
                      ? 'mismo día'
                      : `${d.diffDays} día(s) de diferencia`}
                    )
                  </p>
                </div>
                <span className="text-sm font-semibold text-rose-400 shrink-0">
                  {d.amount.toFixed(2)} €
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Suscripciones y gastos fijos detectados */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-semibold text-slate-100 flex items-center gap-2">
            <Repeat className="w-5 h-5 text-emerald-400" />
            Suscripciones y fijos ({recurring.length})
          </h3>
          {monthlyTotal > 0 && (
            <span className="text-xs text-slate-400">
              ~<strong className="text-emerald-400">{monthlyTotal.toFixed(2)} €</strong>
              /mes
            </span>
          )}
        </div>

        {recurring.length === 0 ? (
          <p className="text-sm text-slate-400 py-4 text-center">
            Necesitas subir un CSV con al menos 2 meses para detectar pagos recurrentes.
          </p>
        ) : (
          <div className="divide-y divide-slate-800/70 max-h-64 overflow-y-auto pr-1">
            {recurring.map((item) => (
              <div
                key={item.concept}
                className="py-2.5 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-200 truncate">
                    {item.concept}
                  </p>
                  <p className="text-xs text-slate-400">
                    Detectado en {item.monthsCount} meses · ~
                    {(item.avgAmount * 12).toFixed(0)} €/año
                  </p>
                </div>
                <span className="text-sm font-semibold text-slate-200 shrink-0">
                  {item.avgAmount.toFixed(2)} €
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
