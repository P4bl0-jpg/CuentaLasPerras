import { useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend
} from 'recharts';

export default function MonthlyEvolutionChart({ transactions }) {
  const data = useMemo(() => {
    const map = {};
    transactions.forEach((t) => {
      if (!t.date) return;
      const d = new Date(t.date);
      if (isNaN(d.getTime())) return;
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      if (!map[key]) {
        map[key] = {
          month: key,
          label: d.toLocaleDateString('es-ES', { month: 'short', year: '2-digit' }),
          Ingresos: 0,
          Gastos: 0
        };
      }
      const val = Number(t.amount) || 0;
      if (val >= 0) map[key].Ingresos += val;
      else map[key].Gastos += Math.abs(val);
    });

    return Object.values(map)
      .sort((a, b) => a.month.localeCompare(b.month))
      .map((item) => ({
        ...item,
        Ingresos: Number(item.Ingresos.toFixed(2)),
        Gastos: Number(item.Gastos.toFixed(2))
      }));
  }, [transactions]);

  if (data.length === 0) return null;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
      <h3 className="font-semibold text-slate-100 mb-4">
        Evolución mensual (Ingresos vs Gastos)
      </h3>
      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--clp-border, #1e293b)" />
            <XAxis dataKey="label" stroke="var(--clp-muted, #94a3b8)" fontSize={12} />
            <YAxis stroke="var(--clp-muted, #94a3b8)" fontSize={12} />
            <Tooltip
              contentStyle={{
                backgroundColor: 'var(--clp-surface, #0f172a)',
                borderColor: 'var(--clp-border, #1e293b)',
                borderRadius: '12px',
                color: 'var(--clp-text, #f1f5f9)'
              }}
              formatter={(value) => `${Number(value).toFixed(2)} €`}
            />
            <Legend />
            <Bar dataKey="Ingresos" fill="var(--clp-income, #34d399)" radius={[6, 6, 0, 0]} />
            <Bar dataKey="Gastos" fill="var(--clp-expense, #fb7185)" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}