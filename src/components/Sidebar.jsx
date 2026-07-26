import React from 'react';
import logoImg from '../assets/logo.png';

export default function Sidebar({ activeTab, setActiveTab, userName }) {
  // Compute avatar initials (up to 2 chars) from the stored name
  const initials = userName
    ? userName.trim().split(/\s+/).map((w) => w[0]?.toUpperCase()).slice(0, 2).join('')
    : '?';
  const navItems = [
    { id: 'overview', label: 'Overview', icon: 'dashboard' },
    { id: 'transactions', label: 'Transactions', icon: 'receipt_long' },
    { id: 'debts', label: 'Debts & Installments', icon: 'credit_card' },
    { id: 'reports', label: 'Reports', icon: 'bar_chart' },
    { id: 'settings', label: 'Settings', icon: 'settings' },
  ];

  return (
    <aside className="w-[280px] h-screen fixed left-0 top-0 bg-surface-container-low/80 dark:bg-slate-900/90 backdrop-blur-3xl border-r border-outline-variant/30 dark:border-slate-800 flex flex-col p-gutter z-50 transition-colors">
      {/* Brand Header */}
      <div className="mb-stack-lg">
        <div className="flex items-center gap-2.5">
          <img
            src={logoImg}
            alt="Lumina Logo"
            className="w-9 h-9 rounded-xl object-cover shadow-sm border border-outline-variant/30 dark:border-slate-700/60 flex-shrink-0 bg-white/10 dark:bg-slate-800/60"
          />
          <div>
            <h1 className="font-headline-md text-headline-md font-extrabold text-primary dark:text-blue-400 tracking-tight leading-none">
              Lumina
            </h1>
            <p className="font-label-md text-[10px] text-on-surface-variant dark:text-slate-400 opacity-80 mt-0.5 font-semibold">
              Desktop • ₱ PHP Engine
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-stack-md px-stack-md py-stack-sm rounded-lg font-bold transition-all text-left cursor-pointer ${
                isActive
                  ? 'bg-primary-container dark:bg-blue-600/90 text-on-primary-container dark:text-white shadow-sm'
                  : 'text-on-surface-variant dark:text-slate-300 hover:bg-surface-container-high dark:hover:bg-slate-800'
              }`}
            >
              <span className={`material-symbols-outlined ${isActive ? 'material-symbols-filled' : ''}`}>
                {item.icon}
              </span>
              <span className="text-xs">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* User Profile Card & Footer */}
      <div className="mt-auto space-y-2 border-t border-outline-variant/20 dark:border-slate-800 pt-stack-md">
        <button
          onClick={() => setActiveTab('settings')}
          className="w-full flex items-center gap-stack-md px-stack-md py-stack-sm text-on-surface-variant dark:text-slate-300 hover:bg-surface-container-high dark:hover:bg-slate-800 rounded-lg transition-colors text-left"
        >
          <span className="material-symbols-outlined">help</span>
          <span className="text-xs">Help &amp; Support</span>
        </button>

        {/* User Profile Card */}
        <div className="flex items-center gap-3 px-stack-md pt-1 pb-1">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 dark:from-blue-600 dark:to-indigo-700 flex items-center justify-center text-white font-extrabold text-xs shadow-sm flex-shrink-0">
            {initials}
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-bold text-xs text-on-surface dark:text-slate-100 truncate">
              {userName || '—'}
            </span>
            <span className="text-[10px] text-outline dark:text-slate-400 font-semibold truncate">Personal Workspace</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
