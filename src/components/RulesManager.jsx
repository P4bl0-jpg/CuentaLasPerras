import { useState } from 'react';
import { X, Trash2, Plus, Tag } from 'lucide-react';

const RULES_KEY = 'cuentalasperras_custom_rules';
const DEFAULT_CATEGORIES = [
  'Supermercado',
  'Restaurantes',
  'Transporte',
  'Suscripciones',
  'Vivienda',
  'Compras',
  'Salud',
  'Ocio',
  'Ingresos',
  'Otros'
];

function loadRules() {
  try {
    const raw = localStorage.getItem(RULES_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export default function RulesManager({ onClose, onRulesUpdated }) {
  const [rules, setRules] = useState(loadRules);
  const [keyword, setKeyword] = useState('');
  const [category, setCategory] = useState('Supermercado');

  const saveAndNotify = (nextRules) => {
    setRules(nextRules);
    localStorage.setItem(RULES_KEY, JSON.stringify(nextRules));
    if (onRulesUpdated) onRulesUpdated();
  };

  const handleAdd = (e) => {
    e.preventDefault();
    const clean = keyword.trim().toLowerCase();
    if (!clean) return;
    saveAndNotify({ ...rules, [clean]: category });
    setKeyword('');
  };

  const handleDelete = (key) => {
    const next = { ...rules };
    delete next[key];
    saveAndNotify(next);
  };

  const handleCategoryEdit = (key, newCategory) => {
    saveAndNotify({ ...rules, [key]: newCategory });
  };

  const entries = Object.entries(rules);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Cabecera */}
        <div className="flex items-center justify-between p-5 border-b border-slate-800">
          <h2 className="text-lg font-semibold text-slate-100 flex items-center gap-2">
            <Tag className="w-5 h-5 text-emerald-400" />
            Reglas de categorización ({entries.length})
          </h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-200 p-1 rounded-lg hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Formulario para añadir regla */}
        <form onSubmit={handleAdd} className="p-4 border-b border-slate-800 flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            placeholder="Palabra clave (ej: mercadona, netflix)..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-emerald-500"
          >
            {DEFAULT_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="bg-emerald-600 hover:bg-emerald-500 text-white px-3.5 py-2 rounded-xl text-sm font-medium flex items-center justify-center gap-1.5 transition shrink-0"
          >
            <Plus className="w-4 h-4" />
            Añadir
          </button>
        </form>

        {/* Lista de reglas guardadas */}
        <div className="p-4 overflow-y-auto space-y-2 flex-1">
          {entries.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-8">
              Aún no tienes reglas guardadas. Cambia la categoría de cualquier movimiento o añade una arriba.
            </p>
          ) : (
            entries.map(([key, cat]) => (
              <div
                key={key}
                className="flex items-center justify-between gap-3 bg-slate-950/60 border border-slate-800 rounded-xl px-3.5 py-2.5"
              >
                <span className="text-sm font-medium text-slate-200 truncate flex-1">
                  {key}
                </span>
                <select
                  value={cat}
                  onChange={(e) => handleCategoryEdit(key, e.target.value)}
                  className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
                >
                  {DEFAULT_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <button
                  onClick={() => handleDelete(key)}
                  className="text-slate-500 hover:text-rose-400 p-1 rounded-lg hover:bg-slate-800 transition"
                  title="Borrar regla"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
