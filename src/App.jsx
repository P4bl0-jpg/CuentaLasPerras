import { useState, useRef, useEffect } from 'react';
import ThemeCustomizer from './components/ThemeCustomizer';
import RulesManager from './components/RulesManager';
import { THEME_KEY, loadTheme, applyTheme } from './utils/theme';
import { saveCustomRule, applyCustomRules } from './utils/categorize';
import RecurringAndDuplicates from './components/RecurringAndDuplicates';
import {
  ShieldCheck,
  Trash2,
  PieChart,
  CalendarCheck,
  ShoppingCart,
  Download,
  Upload,
  PiggyBank,
  Palette,
  Settings,
  Tag
} from 'lucide-react';
import CsvColumnMapper from './components/CsvColumnMapper';
import MonthlyEvolutionChart from './components/MonthlyEvolutionChart';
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
  const [theme, setTheme] = useState(loadTheme);
  const [showTheme, setShowTheme] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showRules, setShowRules] = useState(false);

  useEffect(() => {
    applyTheme(theme);
    localStorage.setItem(THEME_KEY, JSON.stringify(theme));
  }, [theme]);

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
    setTransactions(applyCustomRules(data));
    setPendingCsv(null);
  };

  const handleLoadSample = async () => {
    setLoading(true);
    try {
      const data = await parseCsvFile(`${import.meta.env.BASE_URL}sample-expenses.csv`, true);
      setTransactions(applyCustomRules(data));
    } catch (err) {
      console.error('Error al cargar datos de ejemplo:', err);
      alert('No se encontró sample-expenses.csv en la carpeta public.');
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryChange = (id, newCategory) => {
    setTransactions((prev) =>
      prev.map((t) => {
        if (t.id === id) {
          saveCustomRule(t.concept, newCategory);
          return { ...t, category: newCategory };
        }
        return t;
      })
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

          <div className="flex items-center gap-2">
            {activeTab === 'dashboard' && transactions.length > 0 && (
              <button
                onClick={() => setTransactions([])}
                className="bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-sm px-3.5 py-2 rounded-xl flex items-center gap-2 transition"
              >
                <Trash2 className="w-4 h-4 text-rose-400" />
                <span>Limpiar CSV</span>
              </button>
            )}

            {/* Menú desplegable de ajustes (ruedita) */}
            <div className="relative">
              <button
                onClick={() => setShowSettings((v) => !v)}
                className="bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 p-2.5 rounded-xl flex items-center justify-center transition"
                title="Ajustes"
              >
                <Settings
                  className={`w-5 h-5 transition-transform duration-300 ${
                    showSettings ? 'rotate-90 text-emerald-400' : 'text-slate-300'
                  }`}
                />
              </button>

              {showSettings && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setShowSettings(false)}
                  />
                  <div className="absolute right-0 mt-2 w-56 bg-slate-900 border border-slate-700 rounded-2xl shadow-xl p-2 z-50 space-y-1">
                    <button
                      onClick={() => {
                        setShowSettings(false);
                        setShowTheme(true);
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl text-sm text-slate-200 hover:bg-slate-800 flex items-center gap-2.5 transition"
                    >
                      <Palette className="w-4 h-4 text-emerald-400" />
                      Personalizar colores
                    </button>

                    <button
                      onClick={() => {
                        setShowSettings(false);
                        setShowRules(true);
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl text-sm text-slate-200 hover:bg-slate-800 flex items-center gap-2.5 transition"
                    >
                      <Tag className="w-4 h-4 text-emerald-400" />
                      Gestionar reglas
                    </button>

                    <div className="border-t border-slate-800 my-1" />

                    <button
                      onClick={() => {
                        setShowSettings(false);
                        exportBackup();
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl text-sm text-slate-200 hover:bg-slate-800 flex items-center gap-2.5 transition"
                    >
                      <Download className="w-4 h-4 text-emerald-400" />
                      Exportar backup
                    </button>

                    <label className="w-full text-left px-3 py-2 rounded-xl text-sm text-slate-200 hover:bg-slate-800 flex items-center gap-2.5 transition cursor-pointer">
                      <Upload className="w-4 h-4 text-sky-400" />
                      Importar backup
                      <input
                        ref={backupInputRef}
                        type="file"
                        accept=".json"
                        onChange={(e) => {
                          setShowSettings(false);
                          handleImportBackup(e);
                        }}
                        className="hidden"
                      />
                    </label>
                  </div>
                </>
              )}
            </div>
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
              <MonthlyEvolutionChart transactions={transactions} />
              <BudgetLimits transactions={transactions} />
              <RecurringAndDuplicates transactions={transactions} />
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

      {showTheme && (
        <ThemeCustomizer
          theme={theme}
          onChange={setTheme}
          onClose={() => setShowTheme(false)}
        />
      )}

      {showRules && (
        <RulesManager
          onClose={() => setShowRules(false)}
          onRulesUpdated={() =>
            setTransactions((prev) => applyCustomRules([...prev]))
          }
        />
      )}
    </div>
  );
}
