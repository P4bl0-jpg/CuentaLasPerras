import { TrendingUp, TrendingDown, Wallet } from 'lucide-react';

const formatEuro = (val) =>
  new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(val);

export default function SummaryCards({ transactions }) {
  const income = transactions
    .filter((t) => t.amount > 0)
    .reduce((acc, t) => acc + t.amount, 0);

  const expenses = transactions
    .filter((t) => t.amount < 0)
    .reduce((acc, t) => acc + Math.abs(t.amount), 0);

  const balance = income - expenses;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-slate-400">Ingresos</span>
          <TrendingUp className="w-5 h-5 text-emerald-400" />
        </div>
        <p className="text-2xl font-bold text-emerald-400">{formatEuro(income)}</p>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-slate-400">Gastos</span>
          <TrendingDown className="w-5 h-5 text-rose-400" />
        </div>
        <p className="text-2xl font-bold text-rose-400">{formatEuro(expenses)}</p>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-slate-400">Balance Neto</span>
          <Wallet className="w-5 h-5 text-sky-400" />
        </div>
        <p className={`text-2xl font-bold ${balance >= 0 ? 'text-sky-400' : 'text-amber-400'}`}>
          {formatEuro(balance)}
        </p>
      </div>
    </div>
  );
}