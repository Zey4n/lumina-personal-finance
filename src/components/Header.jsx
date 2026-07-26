import React from 'react';

export default function Header({
  activeTab,
  searchQuery,
  setSearchQuery,
  onOpenAddModal,
  isDarkMode,
  onToggleDarkMode
}) {
  return (
    <header className="fixed top-0 right-0 w-[calc(100%-280px)] h-16 bg-surface/80 dark:bg-slate-900/90 backdrop-blur-xl border-b border-outline-variant/20 dark:border-slate-800 flex justify-between items-center px-6 z-40 transition-colors">
      {/* Search Input (Only available in Transactions section) */}
      <div className="flex items-center gap-4">
        {activeTab === 'transactions' && (
          <div className="relative group">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline dark:text-slate-400 text-[18px]">
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search transactions..."
              className="bg-surface-container-low dark:bg-slate-800/80 border border-transparent dark:border-slate-700/50 focus:ring-1 focus:ring-primary rounded-full pl-10 pr-4 py-1.5 text-xs dark:text-slate-100 dark:placeholder-slate-400 w-72 transition-all outline-none"
            />
          </div>
        )}
      </div>

      {/* Right Controls & Actions */}
      <div className="flex items-center gap-3">
        {/* Dark Mode Toggle */}
        <button
          onClick={onToggleDarkMode}
          title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          className="p-2 text-on-surface-variant dark:text-slate-300 hover:bg-surface-container-high dark:hover:bg-slate-800 rounded-full transition-all cursor-pointer active:scale-95 flex items-center justify-center"
        >
          <span className="material-symbols-outlined text-[20px]">
            {isDarkMode ? 'light_mode' : 'dark_mode'}
          </span>
        </button>

        <div className="h-5 w-[1px] bg-outline-variant/30 dark:bg-slate-800"></div>

        {/* Primary Add Transaction Action */}
        <button
          onClick={onOpenAddModal}
          className="flex items-center gap-2 bg-primary dark:bg-blue-600 text-on-primary px-4 py-2 rounded-lg font-bold text-xs hover:shadow-md transition-all active:scale-95 cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
          <span>Add Transaction</span>
        </button>
      </div>
    </header>
  );
}
