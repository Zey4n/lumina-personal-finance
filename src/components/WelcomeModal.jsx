import React, { useState } from 'react';
import logoImg from '../assets/logo.png';

export default function WelcomeModal({ onComplete }) {
  const [name, setName] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    setSubmitted(true);
    // Small delay to show the animated checkmark before closing
    setTimeout(() => onComplete(trimmed), 900);
  };

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-md">
      <div
        className="relative bg-surface-container-lowest dark:bg-slate-900 border border-outline-variant/40 dark:border-slate-700 rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden"
        style={{ animation: 'fadeSlideIn 0.35s cubic-bezier(0.16,1,0.3,1)' }}
      >
        {/* Glow top strip */}
        <div className="h-1 w-full bg-gradient-to-r from-blue-500 via-indigo-500 to-amber-400" />

        <div className="p-8">
          {/* Logo + brand */}
          <div className="flex flex-col items-center gap-3 mb-7">
            <img
              src={logoImg}
              alt="Lumina Logo"
              className="w-16 h-16 rounded-2xl object-cover shadow-lg border border-outline-variant/20 dark:border-slate-700"
            />
            <div className="text-center">
              <h1 className="text-2xl font-extrabold text-on-surface dark:text-slate-100 tracking-tight">
                Welcome to <span className="text-primary dark:text-blue-400">Lumina</span>
              </h1>
              <p className="text-sm text-on-surface-variant dark:text-slate-400 mt-1">
                Your personal finance dashboard in Philippine Peso.
              </p>
            </div>
          </div>

          {!submitted ? (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-on-surface-variant dark:text-slate-400 uppercase tracking-widest mb-2">
                  What should we call you?
                </label>
                <input
                  autoFocus
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Name / Nickname"
                  maxLength={32}
                  className="w-full bg-surface-container-low dark:bg-slate-800 border border-outline-variant/40 dark:border-slate-600 focus:border-primary dark:focus:border-blue-500 rounded-xl px-4 py-3 text-sm font-medium text-on-surface dark:text-slate-100 placeholder:text-outline/50 dark:placeholder:text-slate-500 outline-none transition-all focus:ring-2 focus:ring-primary/20 dark:focus:ring-blue-500/20"
                />
                <p className="text-[11px] text-outline dark:text-slate-500 mt-1.5">
                  This name will appear in your sidebar. You can change it anytime in Settings.
                </p>
              </div>

              <button
                type="submit"
                disabled={!name.trim()}
                className="w-full bg-primary dark:bg-blue-600 disabled:opacity-40 disabled:cursor-not-allowed text-on-primary font-bold py-3 rounded-xl text-sm hover:shadow-lg transition-all active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2"
              >
                <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                Get Started
              </button>
            </form>
          ) : (
            // Success state
            <div className="flex flex-col items-center gap-3 py-4">
              <div className="w-14 h-14 rounded-full bg-secondary-container/40 dark:bg-green-950 flex items-center justify-center">
                <span className="material-symbols-outlined text-[32px] text-secondary dark:text-green-400 material-symbols-filled">check_circle</span>
              </div>
              <p className="text-base font-bold text-on-surface dark:text-slate-100">
                Welcome, <span className="text-primary dark:text-blue-400">{name.trim()}</span>! ✦
              </p>
              <p className="text-xs text-outline dark:text-slate-400">Setting up your workspace…</p>
            </div>
          )}
        </div>

        {/* Subtle footer */}
        <div className="px-8 py-3 border-t border-outline-variant/20 dark:border-slate-800 flex items-center gap-1.5">
          <span className="material-symbols-outlined text-[13px] text-outline dark:text-slate-500">lock</span>
          <span className="text-[10px] text-outline dark:text-slate-500">Your data stays on your device. No accounts, no cloud.</span>
        </div>
      </div>

      <style>{`
        @keyframes fadeSlideIn {
          from { opacity: 0; transform: translateY(20px) scale(0.97); }
          to   { opacity: 1; transform: translateY(0)   scale(1);    }
        }
      `}</style>
    </div>
  );
}
