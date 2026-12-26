import { useState, useEffect } from 'react';
import { Plus, Trash2, CheckCircle2, Circle, Calendar } from 'lucide-react';
import { CATEGORIES } from '../utils/categorize';

const STORAGE_KEY = 'cuentalasperras_monthly_bills';
const BILL_CATEGORIES = CATEGORIES.filter((c) => c !== 'Ingresos');

export default function MonthlyBills() {
  const [bills, setBills] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved
      ? JSON.parse(saved)
      : [
          { id: 1, name: 'Alquiler', amount: 750, day: 1, category: 'Vivienda', paid: false },
          { id: 2, name: 'Internet / Móvil', amount: 35, day: 5, category: 'Suministros', paid: false },
          { id: 3, name: 'Gimnasio', amount: 34.9, day: 10, category: 'Suscripciones', paid: false }
        ];
  });

  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [day, setDay] = useState('1');
  const [category, setCategory] = useState('Suministros');
  const [filterCat, setFilterCat] = useState('Todas');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bills));
  }, [bills]);

  const handleAdd = (e) => {
    e.preventDefault();
    const num = parseFloat(amount.replace(',', '.'));
    if (!name.trim() || isNaN(num) || num <= 0) return;

    setBills((prev) => [
      ...prev,
      {
        id: Date.now(),
        name: name.trim(),
        amount: num,
        day: Number(day) || 1,
        category,
        paid: false
      }
    ]);
    setName('');
    setAmount('');
  };

  const togglePaid = (id) => {
    setBills((prev) =>
      prev.map((b) => (b.id === id ? { ...b, paid: !b.paid } : b))
    );
  };

  const removeBill = (id) => {
    setBills((prev) => prev.filter((b) => b.id !== id));
  };

  const resetMonth = () => {
    setBills((prev) => prev.map((b) => ({ ...b, paid: false })));
  };

  const total = bills.reduce((acc, b) => acc + b.amount, 0);
  const paidTotal = bills.filter((b) => b.paid).reduce((acc, b) => acc + b.amount, 0);
  const pending = total - paidTotal;

  const visibleBills = bills
    .filter((b) => filterCat === 'Todas' || (b.category || 'Otros') === filterCat)
    .sort((a, b) => a.day - b.day);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <p className="text-sm text-slate-400">Total Fijos / Mes</p>
          <p className="text-2xl font-bold text-slate-100 mt-1">{total.toFixed(2)} €</p>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <p className="text-sm text-slate-400">Pagado este mes</p>
          <p className="text-2xl font-bold text-emerald-400 mt-1">{paidTotal.toFixed(2)} €</p>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <p className="text-sm text-slate-400">Pendiente</p>
          <p className="text-2xl font-bold text-rose-400 mt-1">{pending.toFixed(2)} €</p>
        </div>
      </div>

      <form
        onSubmit={handleAdd}
        className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col sm:flex-row flex-wrap gap-3"
      >
        <input
          type="text"
          placeholder="Ej: Luz, Netflix, Seguro..."
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="flex-1 min-w-[180px] bg-slate-950 border border-slate-700 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-emerald-500"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="w-full sm:w-44 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-emerald-500"
        >
          {BILL_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
        <input
          type="text"
          placeholder="Importe (€)"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="w-full sm:w-32 bg-slate-950 border border-slate-700 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-emerald-500"
        />
        <input
          type="number"
          min="1"
          max="31"
          placeholder="Día"
          value={day}
          onChange={(e) => setDay(e.target.value)}
          className="w-full sm:w-20 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-emerald-500"
        />
        <button
          type="submit"
          className="bg-emerald-600 hover:bg-emerald-500 text-white font-medium px-5 py-2 rounded-xl flex items-center justify-center gap-2 transition"
        >
          <Plus className="w-4 h-4" />
          Añadir
        </button>
      </form>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <h3 className="font-semibold">Tus gastos fijos mensuales ({visibleBills.length})</h3>
          <div className="flex items-center gap-3">
            <select
              value={filterCat}
              onChange={(e) => setFilterCat(e.target.value)}
              className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-xs focus:outline-none focus:border-emerald-500"
            >
              <option value="Todas">Todas las categorías</option>
              {BILL_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <button
              onClick={resetMonth}
              className="text-xs text-slate-400 hover:text-emerald-400 transition whitespace-nowrap"
            >
              Reiniciar mes
            </button>
          </div>
        </div>

        <div className="divide-y divide-slate-800/70">
          {visibleBills.map((bill) => (
            <div key={bill.id} className="py-3 flex items-center justify-between gap-3">
              <button
                onClick={() => togglePaid(bill.id)}
                className="flex items-center gap-3 text-left flex-1 min-w-0"
              >
                {bill.paid ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                ) : (
                  <Circle className="w-5 h-5 text-slate-500 shrink-0" />
                )}
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p
                      className={`font-medium ${
                        bill.paid ? 'line-through text-slate-500' : 'text-slate-100'
                      }`}
                    >
                      {bill.name}
                    </p>
                    <span className="text-[11px] bg-slate-800 text-slate-300 border border-slate-700 px-2 py-0.5 rounded-full">
                      {bill.category || 'Otros'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                    <Calendar className="w-3 h-3" /> Día {bill.day} de cada mes
                  </p>
                </div>
              </button>
              <div className="flex items-center gap-4 shrink-0">
                <span className={`font-semibold ${bill.paid ? 'text-slate-500' : 'text-rose-400'}`}>
                  {bill.amount.toFixed(2)} €
                </span>
                <button
                  onClick={() => removeBill(bill.id)}
                  className="text-slate-500 hover:text-rose-400 transition"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}