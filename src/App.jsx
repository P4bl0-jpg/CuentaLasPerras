import { useState } from 'react';
import { ShieldCheck, Trash2 } from 'lucide-react';
import FileUploader from './components/FileUploader';
import SummaryCards from './components/SummaryCards';
import Charts from './components/Charts';
import TransactionList from './components/TransactionList';
import { parseCsvFile } from './utils/parseCsv';

export default function App() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleFileUpload = async (file) => {
    setLoading(true);
    try {
      const data = await parseCsvFile(file, false);
      setTransactions(data);
    } catch (err) {
      console.error('Error al leer el CSV:', err);
      alert('No se pudo leer el archivo CSV.');
    } finally {
      setLoading(false);
    }
  };

  const handleLoadSample = async () => {
    setLoading(true);
    try {
      const data = await parseCsvFile('/sample-expenses.csv', true);
      setTransactions(data);
    } catch (err) {
      console.error('Error al cargar datos de ejemplo:', err);
      alert('No se encontró /sample-expenses.csv en la carpeta public.');
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryChange = (id, newCategory) => {
    setTransactions((prev) =>
      prev.map((t) => (t.id === id ? { ...t, category: newCategory } : t))
    );
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              Cuenta<span className="text-emerald-400">LasPerras</span>
            </h1>
            <p className="text-sm text-slate-400 flex items-center gap-1.5 mt-1">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              Análisis de gastos 100% en local — sin servidores ni rastreo
            </p>
          </div>

          {transactions.length > 0 && (
            <button
              onClick={() => setTransactions([])}
              className="self-start sm:self-auto bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-sm px-4 py-2 rounded-xl flex items-center gap-2 transition"
            >
              <Trash2 className="w-4 h-4 text-rose-400" />
              <span>Limpiar datos</span>
            </button>
          )}
        </header>

        {transactions.length === 0 ? (
          <FileUploader
            onFileUpload={handleFileUpload}
            onLoadSample={handleLoadSample}
            loading={loading}
          />
        ) : (
          <>
            <SummaryCards transactions={transactions} />
            <Charts transactions={transactions} />
            <TransactionList
              transactions={transactions}
              onCategoryChange={handleCategoryChange}
            />
          </>
        )}
      </div>
    </div>
  );
}