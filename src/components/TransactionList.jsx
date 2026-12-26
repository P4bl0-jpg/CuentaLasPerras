import { useState } from 'react';
import { CATEGORIES } from '../utils/categorize';
import { Search } from 'lucide-react';

export default function TransactionList({ transactions, onCategoryChange }) {
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('Todas');

  const filtered = transactions.filter((t) => {
    const matchesSearch = t.concept.toLowerCase().includes(search.toLowerCase());
    const matchesCat = filterCat === 'Todas' || t.category === filterCat;
    return matchesSearch && matchesCat;
  });

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <h3 className="text-base font-semibold">Movimientos ({filtered.length})</h3>
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar concepto..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-slate-950 border border-slate-700 rounded-xl pl-9 pr-3 py-1.5 text-sm focus:outline-none focus:border-emerald-500 w-full sm:w-52"
            />
          </div>
          <select
            value={filterCat}
            onChange={(e) => setFilterCat(e.target.value)}
            className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-sm focus:outline-none focus:border-emerald-500"
          >
            <option value="Todas">Todas las categorías</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs uppercase text-slate-400 border-b border-slate-800">
            <tr>
              <th className="py-3 px-2">Fecha</th>
              <th className="py-3 px-2">Concepto</th>
              <th className="py-3 px-2">Categoría</th>
              <th className="py-3 px-2 text-right">Importe</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {filtered.map((t) => (
              <tr key={t.id} className="hover:bg-slate-800/40 transition">
                <td className="py-3 px-2 text-slate-400 whitespace-nowrap">{t.date}</td>
                <td className="py-3 px-2 font-medium text-slate-100">{t.concept}</td>
                <td className="py-3 px-2">
                  <select
                    value={t.category}
                    onChange={(e) => onCategoryChange(t.id, e.target.value)}
                    className="bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-xs focus:outline-none focus:border-emerald-500"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </td>
                <td
                  className={`py-3 px-2 text-right font-semibold whitespace-nowrap ${
                    t.amount >= 0 ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {t.amount >= 0 ? '+' : ''}
                  {t.amount.toFixed(2)} €
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}