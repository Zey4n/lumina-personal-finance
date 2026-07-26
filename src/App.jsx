import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import BalanceOverview from './components/BalanceOverview';
import TransactionLedger from './components/TransactionLedger';
import DebtTracker from './components/DebtTracker';
import DebtModal from './components/DebtModal';
import ReportGenerator from './components/ReportGenerator';
import TransactionModal from './components/TransactionModal';
import WelcomeModal from './components/WelcomeModal';
import {
  loadTransactions,
  saveTransactions,
  loadDebts,
  saveDebts,
  loadTheme,
  saveTheme,
  nowPHT,
  todayPHT,
  formatPHP
} from './services/storage';

export default function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [transactions, setTransactions] = useState([]);
  const [debts, setDebts] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isDarkMode, setIsDarkMode] = useState(false);

  // User name (persisted in localStorage)
  const LUMINA_USER_KEY = 'lumina_user_name_v1';
  const [userName, setUserName] = useState('');
  const [showWelcome, setShowWelcome] = useState(false);

  // Transaction Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState(null);

  // Debt Modal state
  const [isDebtModalOpen, setIsDebtModalOpen] = useState(false);
  const [editingDebt, setEditingDebt] = useState(null);

  // Initial Load & Theme class sync
  useEffect(() => {
    const loadedTx = loadTransactions();
    const loadedDebtsList = loadDebts();
    const darkTheme = loadTheme();

    setTransactions(loadedTx);
    setDebts(loadedDebtsList);
    setIsDarkMode(darkTheme);

    if (darkTheme) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }

    // First-launch check: show welcome modal if no name saved yet
    const savedName = localStorage.getItem(LUMINA_USER_KEY);
    if (savedName) {
      setUserName(savedName);
    } else {
      setShowWelcome(true);
    }
  }, []);

  // Toggle Dark Mode
  const handleToggleDarkMode = () => {
    const nextDark = !isDarkMode;
    setIsDarkMode(nextDark);
    saveTheme(nextDark);
    if (nextDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  // State updaters
  const updateTransactionsState = (newTxList) => {
    setTransactions(newTxList);
    saveTransactions(newTxList);
  };

  const updateDebtsState = (newDebtList) => {
    setDebts(newDebtList);
    saveDebts(newDebtList);
  };

  // Delete All Data action
  const handleClearAllData = () => {
    if (window.confirm('⚠️ ARE YOU SURE? This will permanently delete ALL transaction records and scheduled debt/installment items from your application.')) {
      updateTransactionsState([]);
      updateDebtsState([]);
    }
  };

  // Transaction handlers
  const handleSaveTransaction = (tx) => {
    const exists = transactions.some((t) => t.id === tx.id);
    let updated;
    if (exists) {
      updated = transactions.map((t) => (t.id === tx.id ? tx : t));
    } else {
      updated = [tx, ...transactions];
    }
    updateTransactionsState(updated);
  };

  const handleDeleteTransaction = (id) => {
    if (window.confirm('Are you sure you want to delete this transaction record?')) {
      const updated = transactions.filter((t) => t.id !== id);
      updateTransactionsState(updated);
    }
  };

  const handleAddQuickTransaction = (txOrArray) => {
    let updated;
    if (Array.isArray(txOrArray)) {
      updated = [...txOrArray, ...transactions];
    } else {
      updated = [txOrArray, ...transactions];
    }
    updateTransactionsState(updated);
  };

  // Debt & Schedule Handlers
  const handleSaveDebt = (debtData) => {
    const exists = debts.some((d) => d.id === debtData.id);
    let updated;
    if (exists) {
      updated = debts.map((d) => (d.id === debtData.id ? debtData : d));
    } else {
      updated = [debtData, ...debts];
    }
    updateDebtsState(updated);
  };

  const handleAddSchedule = (scheduleItem) => {
    const updated = [scheduleItem, ...debts];
    updateDebtsState(updated);
  };

  const handleDeleteDebt = (debtId) => {
    if (window.confirm('Are you sure you want to delete this scheduled due?')) {
      const updated = debts.filter((d) => d.id !== debtId);
      updateDebtsState(updated);
    }
  };

  // Pay scheduled item and automatically deduct from selected wallet (Cash/GCash/Bank/Card)
  const handlePayInstallment = (debt, paymentMethod) => {
    const today = todayPHT();
    const now = nowPHT();

    // 1. Mark schedule item as Paid
    const updatedDebts = debts.map((d) => {
      if (d.id === debt.id) {
        return {
          ...d,
          status: 'Paid',
          paidDate: today,
          paymentMethod: paymentMethod || 'GCash'
        };
      }
      return d;
    });
    updateDebtsState(updatedDebts);

    // 2. Automatically log an Expense transaction under the selected paymentMethod
    const newTx = {
      id: `tx-${Date.now()}`,
      datetime: now,
      date: today,
      title: `Installment Paid: ${debt.title}`,
      category: debt.category || 'Debt/Installment',
      type: 'Expense',
      paymentMethod: paymentMethod || 'GCash',
      amount: debt.amount,
      status: 'Completed',
      notes: `Payment for scheduled due (${debt.dueDate}) via ${paymentMethod || 'GCash'}`
    };
    updateTransactionsState([newTx, ...transactions]);
  };

  // Handle welcome modal completion
  const handleWelcomeComplete = (chosenName) => {
    localStorage.setItem(LUMINA_USER_KEY, chosenName);
    setUserName(chosenName);
    setShowWelcome(false);
  };

  return (
    <div className="min-h-screen bg-background dark:bg-slate-950 text-on-surface dark:text-slate-100 flex transition-colors">
      {/* FIRST-LAUNCH WELCOME MODAL */}
      {showWelcome && <WelcomeModal onComplete={handleWelcomeComplete} />}

      {/* SIDEBAR NAVIGATION RAIL */}
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} userName={userName} setUserName={(n) => { localStorage.setItem(LUMINA_USER_KEY, n); setUserName(n); }} />

      {/* TOP HEADER */}
      <Header
        activeTab={activeTab}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onOpenAddModal={() => { setEditingTx(null); setIsModalOpen(true); }}
        isDarkMode={isDarkMode}
        onToggleDarkMode={handleToggleDarkMode}
      />

      {/* MAIN CONTENT CANVAS */}
      <main className="ml-[280px] mt-16 p-stack-lg flex-1 h-[calc(100vh-64px)] overflow-y-auto overflow-x-hidden">
        {activeTab === 'overview' && (
          <BalanceOverview
            transactions={transactions}
            debts={debts}
            onAddQuickTransaction={handleAddQuickTransaction}
            onAddSchedule={handleAddSchedule}
            setActiveTab={setActiveTab}
          />
        )}

        {activeTab === 'transactions' && (
          <TransactionLedger
            transactions={transactions}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            onOpenAddModal={() => { setEditingTx(null); setIsModalOpen(true); }}
            onOpenEditModal={(tx) => { setEditingTx(tx); setIsModalOpen(true); }}
            onDeleteTransaction={handleDeleteTransaction}
          />
        )}

        {activeTab === 'debts' && (
          <DebtTracker
            debts={debts}
            onOpenAddDebtModal={() => { setEditingDebt(null); setIsDebtModalOpen(true); }}
            onOpenEditDebtModal={(debt) => { setEditingDebt(debt); setIsDebtModalOpen(true); }}
            onDeleteDebt={handleDeleteDebt}
            onPayInstallment={handlePayInstallment}
          />
        )}

        {activeTab === 'reports' && (
          <ReportGenerator transactions={transactions} />
        )}

        {activeTab === 'settings' && (
          <div className="max-w-[1200px] mx-auto space-y-6">
            <h2 className="font-display text-display text-on-surface dark:text-slate-100">Application Settings</h2>
            
            {/* User Profile Settings Card */}
            <div className="bg-surface-container-lowest dark:bg-slate-900 border border-outline-variant/40 dark:border-slate-800 rounded-xl p-6 shadow-sm space-y-4 card-shine">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 dark:from-blue-600 dark:to-indigo-700 flex items-center justify-center text-white font-extrabold text-sm shadow-sm flex-shrink-0">
                  {userName ? userName.trim().split(/\s+/).map((w) => w[0]?.toUpperCase()).slice(0, 2).join('') : '?'}
                </div>
                <div>
                  <h3 className="font-headline-md text-headline-md text-on-surface dark:text-slate-100">User Profile & Identity</h3>
                  <p className="text-xs text-on-surface-variant dark:text-slate-400">
                    Customize your display name and nickname across the Lumina app shell and sidebar.
                  </p>
                </div>
              </div>

              <div className="pt-2 max-w-md space-y-3">
                <label className="block text-xs font-bold text-on-surface-variant dark:text-slate-400 uppercase tracking-wider">
                  Display Name / Nickname
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={userName}
                    onChange={(e) => {
                      const newName = e.target.value;
                      setUserName(newName);
                      localStorage.setItem(LUMINA_USER_KEY, newName);
                    }}
                    placeholder="Name / Nickname"
                    maxLength={32}
                    className="flex-1 bg-surface-container-low dark:bg-slate-800 border border-outline-variant/40 dark:border-slate-700 focus:border-primary dark:focus:border-blue-500 rounded-xl px-4 py-2.5 text-sm font-medium text-on-surface dark:text-slate-100 outline-none transition-all focus:ring-2 focus:ring-primary/20 dark:focus:ring-blue-500/20"
                  />
                </div>
                <p className="text-[11px] text-outline dark:text-slate-500">
                  Changes save automatically as you type and update the sidebar immediately.
                </p>
              </div>
            </div>

            {/* Data Persistence & Backups Card */}
            <div className="bg-surface-container-lowest dark:bg-slate-900 border border-outline-variant/40 dark:border-slate-800 rounded-xl p-6 shadow-sm space-y-4 card-shine">
              <h3 className="font-headline-md text-headline-md text-on-surface dark:text-slate-100">Data Persistence & Backups</h3>
              <p className="text-xs text-on-surface-variant dark:text-slate-400">
                Your transactions and debt schedule data are stored locally in Philippine Peso format. You can export a JSON backup or reset your state at any time.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  onClick={() => {
                    const backupData = { transactions, debts, userName };
                    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(backupData, null, 2));
                    const dlAnchorElem = document.createElement('a');
                    dlAnchorElem.setAttribute("href", dataStr);
                    dlAnchorElem.setAttribute("download", "lumina_php_backup.json");
                    dlAnchorElem.click();
                  }}
                  className="bg-primary dark:bg-blue-600 text-on-primary px-4 py-2 rounded-lg font-bold text-xs shadow-sm hover:bg-primary-container transition-all cursor-pointer"
                >
                  Export Full JSON Backup
                </button>
                <button
                  onClick={() => {
                    if (window.confirm('Reset all transactions and debt schedules to default demo data?')) {
                      localStorage.clear();
                      window.location.reload();
                    }
                  }}
                  className="bg-surface-container-high dark:bg-slate-800 text-on-surface dark:text-slate-300 px-4 py-2 rounded-lg font-bold text-xs hover:bg-surface-container-highest transition-all cursor-pointer"
                >
                  Reset Demo Data
                </button>
                <button
                  onClick={handleClearAllData}
                  className="bg-error-container/40 dark:bg-red-950/60 text-tertiary dark:text-red-400 border border-error/30 dark:border-red-800/50 px-4 py-2 rounded-lg font-bold text-xs hover:bg-error-container/70 dark:hover:bg-red-900/80 transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-[16px]">delete_forever</span>
                  <span>Clear All Data</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* TRANSACTION CREATION & EDIT MODAL */}
      <TransactionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveTransaction}
        editingTransaction={editingTx}
      />

      {/* DEBT SCHEDULE CREATION & EDIT MODAL */}
      <DebtModal
        isOpen={isDebtModalOpen}
        onClose={() => setIsDebtModalOpen(false)}
        onSave={handleSaveDebt}
        editingDebt={editingDebt}
      />
    </div>
  );
}
