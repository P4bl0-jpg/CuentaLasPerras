import { Palette, X, RotateCcw } from 'lucide-react';
import { THEME_PRESETS, DEFAULT_THEME } from '../utils/theme';

const COLOR_FIELDS = [
  { key: 'accent', label: 'Color principal (botones y pestaña activa)' },
  { key: 'bg', label: 'Fondo de la app' },
  { key: 'surface', label: 'Fondo de las tarjetas' },
  { key: 'border', label: 'Bordes' },
  { key: 'text', label: 'Texto principal' },
  { key: 'muted', label: 'Texto secundario' },
  { key: 'income', label: 'Color de ingresos' },
  { key: 'expense', label: 'Color de gastos' }
];

export default function ThemeCustomizer({ theme, onChange, onClose }) {
  const applyPreset = (key) => {
    onChange({ preset: key, ...THEME_PRESETS[key] });
  };

  const updateField = (key, value) => {
    onChange({ ...theme, preset: 'custom', [key]: value });
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: 'var(--clp-surface)',
          borderColor: 'var(--clp-border)',
          color: 'var(--clp-text)'
        }}
        className="border rounded-2xl p-6 max-w-lg w-full space-y-5 max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-lg flex items-center gap-2">
            <Palette className="w-5 h-5" style={{ color: 'var(--clp-accent)' }} />
            Personalizar colores
          </h3>
          <button onClick={onClose} style={{ color: 'var(--clp-muted)' }} className="hover:opacity-80">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-medium" style={{ color: 'var(--clp-muted)' }}>
            Presets rápidos
          </p>
          <div className="flex flex-wrap gap-2">
            {Object.entries(THEME_PRESETS).map(([key, p]) => {
              const active = theme.preset === key;
              return (
                <button
                  key={key}
                  onClick={() => applyPreset(key)}
                  style={{
                    backgroundColor: p.surface,
                    borderColor: active ? p.accent : p.border,
                    color: p.text
                  }}
                  className="px-3 py-1.5 rounded-xl border-2 text-xs font-medium flex items-center gap-2 transition"
                >
                  <span
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: p.accent }}
                  />
                  {p.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2.5">
          <p className="text-xs font-medium" style={{ color: 'var(--clp-muted)' }}>
            Personalización total
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {COLOR_FIELDS.map(({ key, label }) => (
              <label
                key={key}
                style={{
                  backgroundColor: 'var(--clp-bg)',
                  borderColor: 'var(--clp-border)'
                }}
                className="flex items-center justify-between gap-2 p-2.5 rounded-xl border cursor-pointer"
              >
                <span className="text-xs truncate">{label}</span>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="text-[11px] font-mono" style={{ color: 'var(--clp-muted)' }}>
                    {theme[key]}
                  </span>
                  <input
                    type="color"
                    value={theme[key]}
                    onChange={(e) => updateField(key, e.target.value)}
                    className="w-7 h-7 rounded cursor-pointer border-0 bg-transparent p-0"
                  />
                </div>
              </label>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          <button
            onClick={() => onChange(DEFAULT_THEME)}
            style={{ color: 'var(--clp-muted)' }}
            className="text-xs flex items-center gap-1.5 hover:opacity-80"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Restaurar original
          </button>
          <button
            onClick={onClose}
            style={{ backgroundColor: 'var(--clp-accent)' }}
            className="text-white text-sm font-medium px-5 py-2 rounded-xl transition hover:opacity-90"
          >
            Listo
          </button>
        </div>
      </div>
    </div>
  );
}