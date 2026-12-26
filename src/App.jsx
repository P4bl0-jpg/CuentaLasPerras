import { useState, useRef } from 'react';
import {
  ShieldCheck,
  Trash2,
  PieChart,
  CalendarCheck,
  ShoppingCart,
  Download,
  Upload,
  PiggyBank
} from 'lucide-react';
import CsvColumnMapper from './components/CsvColumnMapper';
import {
  parseCsvFile,
  readRawCsv,
  guessColumns,
  getSavedMapping,
  saveMapping,
  applyMappingToRows
} from './utils/parseCsv';
import SavingsGoals from './components/SavingsGoals';
import FileUploader from './components/FileUploader';
import SummaryCards from './components/SummaryCards';
import Charts from './components/Charts';
import TransactionList from './components/TransactionList';
import MonthlyBills from './components/MonthlyBills';
import ShoppingList from './components/ShoppingList';
import BudgetLimits from './components/BudgetLimits';
import { exportBackup, importBackup } from './utils/backup';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [transactions, setTransactions] = useState([]);
  const [pendingCsv, setPendingCsv] = useState(null);
  const [loading, setLoading] = useState(false);
  const backupInputRef = useRef(null);

  const handleFileUpload = async (file) => {
  setLoading(true);
  try {
    const { headers, rows } = await readRawCsv(file, false);
    const saved = getSavedMapping();
    const guessed = guessColumns(headers);
    const initialMapping =
      saved && headers.includes(saved.date) && headers.includes(saved.concept) && headers.includes(saved.amount)
        ? saved
        : guessed;

    setPendingCsv({ headers, rows, initialMapping });
  } catch (err) {
    console.error('Error al leer el CSV:', err);
    alert('No se pudo leer el archivo CSV.');
  } finally {
    setLoading(false);
  }
};

const handleConfirmMapping = (mapping) => {
  saveMapping(mapping);
  const data = applyMappingToRows(pendingCsv.rows, mapping);
  setTransactions(data);
  setPendingCsv(null);
};

  const handleLoadSample = async () => {
    setLoading(true);
    try {
      const data = await parseCsvFile(`${import.meta.env.BASE_URL}sample-expenses.csv`, true);
      setTransactions(data);
    } catch (err) {
      console.error('Error al cargar datos de ejemplo:', err);
      alert('No se encontró sample-expenses.csv en la carpeta public.');
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryChange = (id, newCategory) => {
    setTransactions((prev) =>
      prev.map((t) => (t.id === id ? { ...t, category: newCategory } : t))
    );
  };

  const handleImportBackup = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await importBackup(file);
      alert('Copia restaurada con éxito. Se recargará la página para aplicar los cambios.');
      window.location.reload();
    } catch (err) {
      alert(err.message || 'Error al importar la copia de seguridad.');
    } finally {
      if (backupInputRef.current) backupInputRef.current.value = '';
    }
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

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={exportBackup}
              className="bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-sm px-3.5 py-2 rounded-xl flex items-center gap-2 transition"
              title="Descargar copia de seguridad en JSON"
            >
              <Download className="w-4 h-4 text-emerald-400" />
              <span>Exportar backup</span>
            </button>

            <label className="cursor-pointer bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-sm px-3.5 py-2 rounded-xl flex items-center gap-2 transition">
              <Upload className="w-4 h-4 text-sky-400" />
              <span>Importar</span>
              <input
                ref={backupInputRef}
                type="file"
                accept=".json"
                onChange={handleImportBackup}
                className="hidden"
              />
            </label>

            {activeTab === 'dashboard' && transactions.length > 0 && (
              <button
                onClick={() => setTransactions([])}
                className="bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-sm px-3.5 py-2 rounded-xl flex items-center gap-2 transition"
              >
                <Trash2 className="w-4 h-4 text-rose-400" />
                <span>Limpiar CSV</span>
              </button>
            )}
          </div>
        </header>

        <nav className="flex flex-wrap gap-2 bg-slate-900 p-1.5 rounded-2xl border border-slate-800 w-fit">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2 transition ${
              activeTab === 'dashboard'
                ? 'bg-emerald-600 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <PieChart className="w-4 h-4" />
            Dashboard CSV
          </button>
          <button
            onClick={() => setActiveTab('savings')}
            className={`px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2 transition ${
              activeTab === 'savings'
                ? 'bg-emerald-600 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <PiggyBank className="w-4 h-4" />
            Hucha
          </button>
          <button
            onClick={() => setActiveTab('bills')}
            className={`px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2 transition ${
              activeTab === 'bills'
                ? 'bg-emerald-600 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <CalendarCheck className="w-4 h-4" />
            Gastos Fijos
          </button>
          <button
            onClick={() => setActiveTab('shopping')}
            className={`px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2 transition ${
              activeTab === 'shopping'
                ? 'bg-emerald-600 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <ShoppingCart className="w-4 h-4" />
            Lista Compra
          </button>
        </nav>

        {activeTab === 'dashboard' &&
          (pendingCsv ? (
            <CsvColumnMapper
              headers={pendingCsv.headers}
              rows={pendingCsv.rows}
              initialMapping={pendingCsv.initialMapping}
              onConfirm={handleConfirmMapping}
              onCancel={() => setPendingCsv(null)}
            />
          ) : transactions.length === 0 ? (
            <FileUploader
              onFileUpload={handleFileUpload}
              onLoadSample={handleLoadSample}
              loading={loading}
            />
          ) : (
            <>
              <SummaryCards transactions={transactions} />
              <Charts transactions={transactions} />
              <BudgetLimits transactions={transactions} />
              <TransactionList
                transactions={transactions}
                onCategoryChange={handleCategoryChange}
              />
            </>
          ))}

        {activeTab === 'bills' && <MonthlyBills />}
        {activeTab === 'shopping' && <ShoppingList />}
        {activeTab === 'savings' && <SavingsGoals />}
      </div>
    </div>
  );
}