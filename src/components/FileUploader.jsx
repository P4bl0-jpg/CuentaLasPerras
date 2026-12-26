import { Upload, FileSpreadsheet } from 'lucide-react';

export default function FileUploader({ onFileUpload, onLoadSample, loading }) {
  const handleChange = (e) => {
    const file = e.target.files?.[0];
    if (file) onFileUpload(file);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-center shadow-lg">
      <div className="max-w-md mx-auto">
        <div className="w-12 h-12 bg-emerald-500/10 text-emerald-400 rounded-xl flex items-center justify-center mx-auto mb-4">
          <Upload className="w-6 h-6" />
        </div>
        <h2 className="text-lg font-semibold mb-1">Sube el CSV de tu banco</h2>
        <p className="text-sm text-slate-400 mb-5">
          100% privado: tus datos se procesan únicamente en tu navegador y nunca salen de tu equipo.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <label className="cursor-pointer bg-emerald-600 hover:bg-emerald-500 text-white font-medium px-5 py-2.5 rounded-xl transition flex items-center justify-center gap-2">
            <Upload className="w-4 h-4" />
            <span>{loading ? 'Procesando...' : 'Elegir archivo CSV'}</span>
            <input
              type="file"
              accept=".csv"
              onChange={handleChange}
              className="hidden"
              disabled={loading}
            />
          </label>

          <button
            onClick={onLoadSample}
            disabled={loading}
            className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium px-5 py-2.5 rounded-xl border border-slate-700 transition flex items-center justify-center gap-2"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
            <span>Probar con datos de ejemplo</span>
          </button>
        </div>
      </div>
    </div>
  );
}