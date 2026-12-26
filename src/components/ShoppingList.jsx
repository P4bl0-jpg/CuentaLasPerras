import { useState, useEffect, useRef } from 'react';
import {
  Plus,
  Trash2,
  CheckSquare,
  Square,
  TrendingUp,
  TrendingDown,
  Camera,
  X,
  Scale,
  Receipt,
  CheckCheck
} from 'lucide-react';

const LIST_KEY = 'cuentalasperras_shopping_list';
const PRICES_KEY = 'cuentalasperras_price_history';
const IMAGES_KEY = 'cuentalasperras_image_history';
const TICKETS_KEY = 'cuentalasperras_shopping_tickets';

function compressImage(file, maxSize = 320, quality = 0.72) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let { width, height } = img;
        if (width > height) {
          if (width > maxSize) {
            height = Math.round((height * maxSize) / width);
            width = maxSize;
          }
        } else if (height > maxSize) {
          width = Math.round((width * maxSize) / height);
          height = maxSize;
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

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
          leche: { unitPrice: 1.05, mode: 'unit' },
          huevos: { unitPrice: 2.35, mode: 'unit' },
          'pechuga de pollo': { unitPrice: 7.9, mode: 'weight' }
        };
  });

  const [imageHistory, setImageHistory] = useState(() => {
    const saved = localStorage.getItem(IMAGES_KEY);
    return saved ? JSON.parse(saved) : {};
  });

  const [tickets, setTickets] = useState(() => {
    const saved = localStorage.getItem(TICKETS_KEY);
    return saved ? JSON.parse(saved) : [];
  });

  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [mode, setMode] = useState('unit');
  const [weight, setWeight] = useState('');
  const [weightUnit, setWeightUnit] = useState('g');
  const [image, setImage] = useState(null);
  const [previewModal, setPreviewModal] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    localStorage.setItem(LIST_KEY, JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    localStorage.setItem(PRICES_KEY, JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    localStorage.setItem(IMAGES_KEY, JSON.stringify(imageHistory));
  }, [imageHistory]);

  useEffect(() => {
    localStorage.setItem(TICKETS_KEY, JSON.stringify(tickets));
  }, [tickets]);

  const handleImageChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImage(file);
      setImage(compressed);
    } catch (err) {
      console.error('Error al procesar la imagen:', err);
      alert('No se pudo procesar la foto.');
    }
  };

  const getPrevEntry = (key) => {
    const raw = history[key];
    if (raw === undefined || raw === null) return null;
    if (typeof raw === 'number') return { unitPrice: raw, mode: 'unit' };
    return raw;
  };

  const handleAdd = (e) => {
    e.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) return;

    const key = cleanName.toLowerCase();
    const prevEntry = getPrevEntry(key);
    const numPrice = price ? parseFloat(price.replace(',', '.')) : NaN;
    const numWeight = weight ? parseFloat(weight.replace(',', '.')) : NaN;
    const weightKg =
      mode === 'weight' && !isNaN(numWeight) && numWeight > 0
        ? weightUnit === 'g'
          ? numWeight / 1000
          : numWeight
        : null;

    let finalTotalPrice = 0;
    let pricePerKg = null;

    if (mode === 'weight' && weightKg) {
      if (!isNaN(numPrice) && numPrice > 0) {
        finalTotalPrice = numPrice;
        pricePerKg = numPrice / weightKg;
      } else if (prevEntry?.unitPrice) {
        pricePerKg = prevEntry.unitPrice;
        finalTotalPrice = pricePerKg * weightKg;
      }
    } else {
      finalTotalPrice = !isNaN(numPrice) && numPrice >= 0 ? numPrice : prevEntry?.unitPrice || 0;
    }

    const finalImage = image || imageHistory[key] || null;
    const currentComparable = mode === 'weight' ? pricePerKg : finalTotalPrice;
    const prevComparable =
      prevEntry && prevEntry.mode === mode ? prevEntry.unitPrice : null;

    const newItem = {
      id: Date.now(),
      name: cleanName,
      mode,
      weightKg,
      weightLabel:
        mode === 'weight' && weightKg
          ? weightUnit === 'g'
            ? `${numWeight} g`
            : `${numWeight} kg`
          : null,
      price: finalTotalPrice,
      pricePerKg,
      prevPrice: prevComparable,
      image: finalImage,
      checked: false
    };

    setItems((prev) => [newItem, ...prev]);

    if (currentComparable !== null && currentComparable > 0) {
      setHistory((prev) => ({
        ...prev,
        [key]: { unitPrice: currentComparable, mode }
      }));
    }
    if (finalImage) {
      setImageHistory((prev) => ({ ...prev, [key]: finalImage }));
    }

    setName('');
    setPrice('');
    setWeight('');
    setImage(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const toggleItem = (id) => {
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, checked: !i.checked } : i))
    );
  };

  const removeItem = (id) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const checkedItems = items.filter((i) => i.checked);
  const toCheckout = checkedItems.length > 0 ? checkedItems : items;
  const totalEstimated = items.reduce((acc, i) => acc + i.price, 0);
  const checkoutTotal = toCheckout.reduce((acc, i) => acc + i.price, 0);

  const handleFinishShopping = () => {
    if (toCheckout.length === 0) return;

    const newTicket = {
      id: Date.now(),
      date: new Date().toISOString(),
      itemCount: toCheckout.length,
      total: checkoutTotal,
      items: toCheckout.map((i) => i.name)
    };

    setTickets((prev) => [newTicket, ...prev]);

    if (checkedItems.length > 0) {
      setItems((prev) => prev.filter((i) => !i.checked));
    } else {
      setItems([]);
    }
  };

  const removeTicket = (id) => {
    setTickets((prev) => prev.filter((t) => t.id !== id));
  };

  const now = new Date();
  const currentMonthTotal = tickets
    .filter((t) => {
      const d = new Date(t.date);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    })
    .reduce((acc, t) => acc + t.total, 0);

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleAdd}
        className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3"
      >
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setMode('unit')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
              mode === 'unit'
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            Por unidad
          </button>
          <button
            type="button"
            onClick={() => setMode('weight')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition ${
              mode === 'weight'
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Scale className="w-3.5 h-3.5" />
            Por peso (carnes, pescado, embutidos)
          </button>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
          <input
            type="text"
            placeholder={
              mode === 'weight'
                ? 'Ej: Pechuga de pollo, Salmón, Jamón...'
                : 'Producto (ej: Leche, Huevos...)'
            }
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-emerald-500"
          />

          {mode === 'weight' && (
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Peso"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                className="w-24 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-emerald-500"
              />
              <select
                value={weightUnit}
                onChange={(e) => setWeightUnit(e.target.value)}
                className="bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-2 text-sm focus:outline-none focus:border-emerald-500"
              >
                <option value="g">g</option>
                <option value="kg">kg</option>
              </select>
            </div>
          )}

          <input
            type="text"
            placeholder={mode === 'weight' ? 'Total pagado (€)' : 'Precio (€) — opcional'}
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="w-full sm:w-44 bg-slate-950 border border-slate-700 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-emerald-500"
          />

          <div className="flex items-center gap-2">
            <label className="cursor-pointer bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 px-3.5 py-2 rounded-xl flex items-center justify-center gap-2 text-sm transition shrink-0">
              <Camera className="w-4 h-4 text-emerald-400" />
              <span className="sm:hidden">Foto</span>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
              />
            </label>

            {image && (
              <div className="relative shrink-0">
                <img
                  src={image}
                  alt="Vista previa"
                  className="w-9 h-9 rounded-lg object-cover border border-slate-700"
                />
                <button
                  type="button"
                  onClick={() => {
                    setImage(null);
                    if (fileInputRef.current) fileInputRef.current.value = '';
                  }}
                  className="absolute -top-1.5 -right-1.5 bg-rose-600 text-white rounded-full p-0.5"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            )}

            <button
              type="submit"
              className="flex-1 sm:flex-none bg-emerald-600 hover:bg-emerald-500 text-white font-medium px-5 py-2 rounded-xl flex items-center justify-center gap-2 transition"
            >
              <Plus className="w-4 h-4" />
              Añadir
            </button>
          </div>
        </div>
      </form>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="font-semibold">Lista de la compra ({items.length})</h3>
            <span className="text-sm font-semibold text-emerald-400">
              Total estimado: {totalEstimated.toFixed(2)} €
            </span>
          </div>

          {items.length > 0 && (
            <button
              onClick={handleFinishShopping}
              className="bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium px-4 py-2 rounded-xl flex items-center justify-center gap-2 transition"
            >
              <CheckCheck className="w-4 h-4" />
              {checkedItems.length > 0
                ? `Finalizar marcados (${checkedItems.length} · ${checkoutTotal.toFixed(2)} €)`
                : `Finalizar compra (${checkoutTotal.toFixed(2)} €)`}
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <p className="text-sm text-slate-400 py-6 text-center">
            Tu lista está vacía. Añade un producto por unidad o por peso para comparar su precio con la última vez.
          </p>
        ) : (
          <div className="divide-y divide-slate-800/70">
            {items.map((item) => {
              const currentRef = item.mode === 'weight' ? item.pricePerKg : item.price;
              const diff =
                item.prevPrice !== null && currentRef !== null
                  ? currentRef - item.prevPrice
                  : null;
              const unitSuffix = item.mode === 'weight' ? '€/kg' : '€';

              return (
                <div key={item.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <button onClick={() => toggleItem(item.id)} className="shrink-0">
                      {item.checked ? (
                        <CheckSquare className="w-5 h-5 text-emerald-400" />
                      ) : (
                        <Square className="w-5 h-5 text-slate-500" />
                      )}
                    </button>

                    {item.image && (
                      <img
                        src={item.image}
                        alt={item.name}
                        onClick={() => setPreviewModal(item)}
                        className="w-11 h-11 rounded-xl object-cover border border-slate-700 cursor-pointer hover:opacity-85 transition shrink-0"
                      />
                    )}

                    <button
                      onClick={() => toggleItem(item.id)}
                      className="text-left min-w-0 flex-1"
                    >
                      <div className="flex items-center gap-2 flex-wrap">
                        <p
                          className={`font-medium truncate ${
                            item.checked ? 'line-through text-slate-500' : 'text-slate-100'
                          }`}
                        >
                          {item.name}
                        </p>
                        {item.weightLabel && (
                          <span className="text-[11px] bg-slate-800 text-sky-300 border border-slate-700 px-2 py-0.5 rounded-full">
                            {item.weightLabel}
                          </span>
                        )}
                      </div>

                      <div className="text-xs text-slate-400 flex items-center gap-2 flex-wrap mt-0.5">
                        {item.mode === 'weight' && item.pricePerKg !== null && (
                          <span className="text-slate-300 font-medium">
                            {item.pricePerKg.toFixed(2)} €/kg
                          </span>
                        )}
                        {item.prevPrice !== null && (
                          <span className="flex items-center gap-1">
                            Antes: {item.prevPrice.toFixed(2)} {unitSuffix}
                            {diff !== null && diff > 0.005 && (
                              <span className="text-rose-400 flex items-center gap-0.5">
                                <TrendingUp className="w-3 h-3" /> +{diff.toFixed(2)} {unitSuffix}
                              </span>
                            )}
                            {diff !== null && diff < -0.005 && (
                              <span className="text-emerald-400 flex items-center gap-0.5">
                                <TrendingDown className="w-3 h-3" /> {diff.toFixed(2)} {unitSuffix}
                              </span>
                            )}
                          </span>
                        )}
                      </div>
                    </button>
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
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

      {/* Historial de tickets */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h3 className="font-semibold flex items-center gap-2">
            <Receipt className="w-5 h-5 text-emerald-400" />
            Historial de tickets ({tickets.length})
          </h3>
          <span className="text-sm text-slate-400">
            Este mes:{' '}
            <strong className="text-emerald-400">{currentMonthTotal.toFixed(2)} €</strong>
          </span>
        </div>

        {tickets.length === 0 ? (
          <p className="text-sm text-slate-400 py-4 text-center">
            Aún no has guardado ningún ticket. Marca productos y pulsa «Finalizar compra» para registrarlo aquí.
          </p>
        ) : (
          <div className="divide-y divide-slate-800/70">
            {tickets.map((t) => (
              <div key={t.id} className="py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-200">
                    {new Date(t.date).toLocaleDateString('es-ES', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                  <p className="text-xs text-slate-400 truncate">
                    {t.itemCount} {t.itemCount === 1 ? 'producto' : 'productos'}:{' '}
                    {t.items.join(', ')}
                  </p>
                </div>
                <div className="flex items-center gap-4 shrink-0">
                  <span className="font-semibold text-emerald-400">
                    {t.total.toFixed(2)} €
                  </span>
                  <button
                    onClick={() => removeTicket(t.id)}
                    className="text-slate-500 hover:text-rose-400 transition"
                    title="Eliminar ticket"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {previewModal && (
        <div
          onClick={() => setPreviewModal(null)}
          className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-slate-900 border border-slate-700 rounded-2xl p-4 max-w-sm w-full space-y-3"
          >
            <div className="flex items-center justify-between">
              <h4 className="font-semibold text-slate-100">{previewModal.name}</h4>
              <button
                onClick={() => setPreviewModal(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <img
              src={previewModal.image}
              alt={previewModal.name}
              className="w-full rounded-xl object-cover border border-slate-800"
            />
          </div>
        </div>
      )}
    </div>
  );
}