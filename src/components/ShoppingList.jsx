import { useState, useEffect } from 'react';
import { Plus, Trash2, CheckSquare, Square, TrendingUp, TrendingDown } from 'lucide-react';

const LIST_KEY = 'cuentalasperras_shopping_list';
const PRICES_KEY = 'cuentalasperras_price_history';

export default function ShoppingList() {
  const [items, setItems] = useState(() => {
    const saved = localStorage.getItem(LIST_KEY);
    return saved ? JSON.parse(saved) : [];
  });

  const [history, setHistory] = useState(() => {
    const saved = localStorage.getItem(PRICES_KEY);
    return saved
      ? JSON.parse(saved)
      : {
          leche: 1.05,
          huevos: 2.35,
          'aceite de oliva': 6.95
        };
  });

  const [name, setName] = useState('');
  const [price, setPrice] = useState('');

  useEffect(() => {
    localStorage.setItem(LIST_KEY, JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    localStorage.setItem(PRICES_KEY, JSON.stringify(history));
  }, [history]);

  const handleAdd = (e) => {
    e.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) return;

    const key = cleanName.toLowerCase();
    const numPrice = price ? parseFloat(price.replace(',', '.')) : history[key] || 0;
    const prevPrice = history[key];

    const newItem = {
      id: Date.now(),
      name: cleanName,
      price: isNaN(numPrice) ? 0 : numPrice,
      prevPrice: prevPrice ?? null,
      checked: false
    };

    setItems((prev) => [newItem, ...prev]);

    if (!isNaN(numPrice) && numPrice > 0) {
      setHistory((prev) => ({ ...prev, [key]: numPrice }));
    }

    setName('');
    setPrice('');
  };

  const toggleItem = (id) => {
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, checked: !i.checked } : i))
    );
  };

  const removeItem = (id) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const totalEstimated = items.reduce((acc, i) => acc + i.price, 0);

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleAdd}
        className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col sm:flex-row gap-3"
      >
        <input
          type="text"
          placeholder="Producto (ej: Leche, Huevos...)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-emerald-500"
        />
        <input
          type="text"
          placeholder="Precio actual (€) — opcional"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          className="w-full sm:w-52 bg-slate-950 border border-slate-700 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-emerald-500"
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
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold">Lista de la compra ({items.length})</h3>
          <span className="text-sm font-semibold text-emerald-400">
            Total estimado: {totalEstimated.toFixed(2)} €
          </span>
        </div>

        {items.length === 0 ? (
          <p className="text-sm text-slate-400 py-6 text-center">
            Tu lista está vacía. Añade un producto arriba para comparar su precio con la última vez.
          </p>
        ) : (
          <div className="divide-y divide-slate-800/70">
            {items.map((item) => {
              const diff = item.prevPrice !== null ? item.price - item.prevPrice : null;
              return (
                <div key={item.id} className="py-3 flex items-center justify-between gap-3">
                  <button
                    onClick={() => toggleItem(item.id)}
                    className="flex items-center gap-3 text-left flex-1"
                  >
                    {item.checked ? (
                      <CheckSquare className="w-5 h-5 text-emerald-400 shrink-0" />
                    ) : (
                      <Square className="w-5 h-5 text-slate-500 shrink-0" />
                    )}
                    <div>
                      <p className={`font-medium ${item.checked ? 'line-through text-slate-500' : 'text-slate-100'}`}>
                        {item.name}
                      </p>
                      {item.prevPrice !== null && (
                        <p className="text-xs text-slate-400 flex items-center gap-1">
                          Antes: {item.prevPrice.toFixed(2)} €
                          {diff !== null && diff > 0 && (
                            <span className="text-rose-400 flex items-center gap-0.5">
                              <TrendingUp className="w-3 h-3" /> +{diff.toFixed(2)} €
                            </span>
                          )}
                          {diff !== null && diff < 0 && (
                            <span className="text-emerald-400 flex items-center gap-0.5">
                              <TrendingDown className="w-3 h-3" /> {diff.toFixed(2)} €
                            </span>
                          )}
                        </p>
                      )}
                    </div>
                  </button>
                  <div className="flex items-center gap-4">
                    <span className="font-semibold text-slate-200">
                      {item.price.toFixed(2)} €
                    </span>
                    <button
                      onClick={() => removeItem(item.id)}
                      className="text-slate-500 hover:text-rose-400 transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}