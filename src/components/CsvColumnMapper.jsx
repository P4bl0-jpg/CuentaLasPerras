import { useState } from 'react';
import { Columns3, Check, X } from 'lucide-react';

export default function CsvColumnMapper({ headers, rows, initialMapping, onConfirm, onCancel }) {
  const [mapping, setMapping] = useState(initialMapping);

  const isValid = mapping.date && mapping.concept && mapping.amount;
  const previewRows = rows.slice(0, 3);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold text-lg flex items-center gap-2">
            <Columns3 className="w-5 h-5 text-emerald-400" />
            Mapeo de columnas del CSV
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Hemos preseleccionado las columnas que mejor encajan. Ajusta las que necesites para que funcione con tu banco.
          </p>
        </div>
        <button
          onClick={onCancel}
          className="text-slate-400 hover:text-white p-1"
          title="Cancelar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { key: 'date', label: 'Columna de Fecha' },
          { key: 'concept', label: 'Columna de Concepto' },
          { key: 'amount', label: 'Columna de Importe' }
        ].map(({ key, label }) => (
          <label key={key} className="space-y-1.5 block">
            <span className="text-xs font-medium text-slate-300">{label}</span>
            <select
              value={mapping[key] || ''}
              onChange={(e) => setMapping((prev) => ({ ...prev, [key]: e.target.value }))}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-emerald-500"
            >
              <option value="">Selecciona una columna...</option>
              {headers.map((h) => (
                <option key={h} value={h}>
                  {h}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>

      {previewRows.length > 0 && (
        <div className="overflow-x-auto border border-slate-800 rounded-xl">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-950 text-slate-400">
              <tr>
                <th className="px-3 py-2">Fecha ({mapping.date || '—'})</th>
                <th className="px-3 py-2">Concepto ({mapping.concept || '—'})</th>
                <th className="px-3 py-2 text-right">Importe ({mapping.amount || '—'})</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {previewRows.map((r, i) => (
                <tr key={i}>
                  <td className="px-3 py-2 text-slate-300">{r[mapping.date] ?? '—'}</td>
                  <td className="px-3 py-2 text-slate-200">{r[mapping.concept] ?? '—'}</td>
                  <td className="px-3 py-2 text-right text-slate-200">{r[mapping.amount] ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex justify-end gap-2">
        <button
          onClick={onCancel}
          className="px-4 py-2 rounded-xl text-sm text-slate-300 bg-slate-800 hover:bg-slate-700 transition"
        >
          Cancelar
        </button>
        <button
          disabled={!isValid}
          onClick={() => onConfirm(mapping)}
          className="px-5 py-2 rounded-xl text-sm font-medium bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed text-white flex items-center gap-2 transition"
        >
          <Check className="w-4 h-4" />
          Aplicar y ver dashboard
        </button>
      </div>
    </div>
  );
}