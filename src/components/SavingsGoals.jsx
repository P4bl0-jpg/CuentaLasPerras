import { useState, useEffect } from 'react';
import { PiggyBank, Plus, Minus, Trash2, Trophy } from 'lucide-react';

const GOALS_KEY = 'cuentalasperras_savings_goals';

export default function SavingsGoals() {
  const [goals, setGoals] = useState(() => {
    const saved = localStorage.getItem(GOALS_KEY);
    return saved
      ? JSON.parse(saved)
      : [
          { id: 1, name: 'Fondo de emergencia', target: 3000, current: 650 },
          { id: 2, name: 'Viaje de verano', target: 800, current: 240 }
        ];
  });

  const [name, setName] = useState('');
  const [target, setTarget] = useState('');
  const [amounts, setAmounts] = useState({});

  useEffect(() => {
    localStorage.setItem(GOALS_KEY, JSON.stringify(goals));
  }, [goals]);

  const handleAddGoal = (e) => {
    e.preventDefault();
    const numTarget = parseFloat(target.replace(',', '.'));
    if (!name.trim() || isNaN(numTarget) || numTarget <= 0) return;

    setGoals((prev) => [
      ...prev,
      { id: Date.now(), name: name.trim(), target: numTarget, current: 0 }
    ]);
    setName('');
    setTarget('');
  };

  const handleUpdateBalance = (id, sign) => {
    const raw = amounts[id];
    const num = parseFloat(String(raw || '').replace(',', '.'));
    if (isNaN(num) || num <= 0) return;

    setGoals((prev) =>
      prev.map((g) => {
        if (g.id !== id) return g;
        const next = Math.max(0, g.current + sign * num);
        return { ...g, current: next };
      })
    );
    setAmounts((prev) => ({ ...prev, [id]: '' }));
  };

  const handleDelete = (id) => {
    setGoals((prev) => prev.filter((g) => g.id !== id));
  };

  const totalSaved = goals.reduce((acc, g) => acc + g.current, 0);
  const totalTarget = goals.reduce((acc, g) => acc + g.target, 0);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <p className="text-sm text-slate-400">Total ahorrado en huchas</p>
          <p className="text-2xl font-bold text-emerald-400 mt-1">{totalSaved.toFixed(2)} €</p>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <p className="text-sm text-slate-400">Objetivo total</p>
          <p className="text-2xl font-bold text-slate-100 mt-1">{totalTarget.toFixed(2)} €</p>
        </div>
      </div>

      <form
        onSubmit={handleAddGoal}
        className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col sm:flex-row gap-3"
      >
        <input
          type="text"
          placeholder="Ej: Coche, PC nuevo, Viaje..."
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-emerald-500"
        />
        <input
          type="text"
          placeholder="Meta (€)"
          value={target}
          onChange={(e) => setTarget(e.target.value)}
          className="w-full sm:w-36 bg-slate-950 border border-slate-700 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-emerald-500"
        />
        <button
          type="submit"
          className="bg-emerald-600 hover:bg-emerald-500 text-white font-medium px-5 py-2 rounded-xl flex items-center justify-center gap-2 transition"
        >
          <Plus className="w-4 h-4" />
          Crear meta
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {goals.length === 0 ? (
          <div className="md:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center text-sm text-slate-400">
            No tienes metas de ahorro todavía. ¡Crea tu primera hucha arriba!
          </div>
        ) : (
          goals.map((goal) => {
            const pct = goal.target > 0 ? (goal.current / goal.target) * 100 : 0;
            const clampedPct = Math.min(pct, 100);
            const completed = pct >= 100;
            const remaining = Math.max(0, goal.target - goal.current);

            return (
              <div
                key={goal.id}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {completed ? (
                      <Trophy className="w-5 h-5 text-amber-400 shrink-0" />
                    ) : (
                      <PiggyBank className="w-5 h-5 text-emerald-400 shrink-0" />
                    )}
                    <h4 className="font-semibold text-slate-100">{goal.name}</h4>
                  </div>
                  <button
                    onClick={() => handleDelete(goal.id)}
                    className="text-slate-500 hover:text-rose-400 transition"
                    title="Eliminar meta"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-300 font-medium">
                      {goal.current.toFixed(2)} € / {goal.target.toFixed(2)} €
                    </span>
                    <span className={completed ? 'text-amber-400 font-semibold' : 'text-emerald-400 font-semibold'}>
                      {pct.toFixed(0)}%
                    </span>
                  </div>
                  <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        completed ? 'bg-amber-400' : 'bg-emerald-500'
                      }`}
                      style={{ width: `${clampedPct}%` }}
                    />
                  </div>
                  <p className="text-xs text-slate-400">
                    {completed
                      ? '¡Meta conseguida! Enhorabuena.'
                      : `Te faltan ${remaining.toFixed(2)} € para completarla.`}
                  </p>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="text"
                    placeholder="Cantidad (€)"
                    value={amounts[goal.id] ?? ''}
                    onChange={(e) =>
                      setAmounts((prev) => ({ ...prev, [goal.id]: e.target.value }))
                    }
                    className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-sm focus:outline-none focus:border-emerald-500"
                  />
                  <button
                    onClick={() => handleUpdateBalance(goal.id, 1)}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1.5 rounded-xl flex items-center gap-1 text-xs font-medium transition"
                    title="Meter dinero"
                  >
                    <Plus className="w-3.5 h-3.5" /> Meter
                  </button>
                  <button
                    onClick={() => handleUpdateBalance(goal.id, -1)}
                    className="bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 px-3 py-1.5 rounded-xl flex items-center gap-1 text-xs font-medium transition"
                    title="Sacar dinero"
                  >
                    <Minus className="w-3.5 h-3.5" /> Sacar
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}