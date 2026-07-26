import React, { useState, useEffect } from 'react';

export default function DebtModal({ isOpen, onClose, onSave, editingDebt }) {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [dueDate, setDueDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [category, setCategory] = useState('Debt/Installment');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (editingDebt) {
      setTitle(editingDebt.title || '');
      setAmount(editingDebt.amount ? editingDebt.amount.toString() : '');
      setDueDate(editingDebt.dueDate || new Date().toISOString().split('T')[0]);
      setCategory(editingDebt.category || 'Debt/Installment');
      setNotes(editingDebt.notes || '');
    } else {
      setTitle('');
      setAmount('');
      setDueDate(new Date().toISOString().split('T')[0]);
      setCategory('Debt/Installment');
      setNotes('');
    }
    setError('');
  }, [editingDebt, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const numAmount = parseFloat(amount);

    if (!title.trim()) {
      setError('Please enter a schedule title.');
      return;
    }
    if (isNaN(numAmount) || numAmount <= 0) {
      setError('Please enter a valid amount.');
      return;
    }
    if (!dueDate) {
      setError('Please select a due date.');
      return;
    }

    const debtData = {
      id: editingDebt ? editingDebt.id : `sched-${Date.now()}`,
      title: title.trim(),
      amount: numAmount,
      dueDate,
      status: editingDebt ? (editingDebt.status || 'Unpaid') : 'Unpaid',
      category,
      notes: notes.trim()
    };

    onSave(debtData);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-on-surface/40 dark:bg-black/60 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-surface-container-lowest dark:bg-slate-900 border border-outline-variant/40 dark:border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-5 relative card-shine dark:text-slate-100">
        <div className="flex justify-between items-center border-b border-outline-variant/20 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary dark:text-blue-400">
              event_upcoming
            </span>
            <h3 className="font-headline-md text-lg font-bold text-on-surface dark:text-slate-100">
              {editingDebt ? 'Edit Scheduled Due' : 'New Scheduled Due / Installment'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-outline hover:text-on-surface dark:hover:text-white rounded-full hover:bg-surface-container dark:hover:bg-slate-800 transition-colors"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {error && (
          <div className="p-2.5 bg-error-container dark:bg-red-950 text-on-error-container dark:text-red-300 rounded-lg text-xs font-semibold flex items-center gap-2">
            <span className="material-symbols-outlined text-[16px]">error</span>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block text-outline dark:text-slate-400 font-label-md uppercase tracking-wider mb-1">
              Title / Item Description *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. October Installment Due"
              className="w-full bg-surface-container-low dark:bg-slate-800 border border-outline-variant/30 dark:border-slate-700 focus:border-primary rounded-lg px-3 py-2 text-sm text-on-surface dark:text-slate-100 outline-none"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-outline dark:text-slate-400 font-label-md uppercase tracking-wider mb-1">
                Amount Due (₱) *
              </label>
              <input
                type="number"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="1633.75"
                className="w-full bg-surface-container-low dark:bg-slate-800 border border-outline-variant/30 dark:border-slate-700 focus:border-primary rounded-lg px-3 py-2 text-sm font-label-md text-on-surface dark:text-slate-100 outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-outline dark:text-slate-400 font-label-md uppercase tracking-wider mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-surface-container-low dark:bg-slate-800 border border-outline-variant/30 dark:border-slate-700 focus:border-primary rounded-lg px-3 py-2 text-xs font-semibold text-on-surface dark:text-slate-100 outline-none"
              >
                {['Debt/Installment', 'Electronics', 'Transport', 'Housing', 'Utilities', 'Shopping', 'Other Expense'].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-outline dark:text-slate-400 font-label-md uppercase tracking-wider mb-1">
              Due Date *
            </label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full bg-surface-container-low dark:bg-slate-800 border border-outline-variant/30 dark:border-slate-700 focus:border-primary rounded-lg px-3 py-2 text-xs text-on-surface dark:text-slate-100 outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-outline dark:text-slate-400 font-label-md uppercase tracking-wider mb-1">
              Notes / Command Details
            </label>
            <textarea
              rows="2"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional notes or command reference..."
              className="w-full bg-surface-container-low dark:bg-slate-800 border border-outline-variant/30 dark:border-slate-700 focus:border-primary rounded-lg px-3 py-2 text-xs text-on-surface dark:text-slate-100 outline-none resize-none"
            ></textarea>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-outline-variant/20 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-surface-container dark:bg-slate-800 text-on-surface dark:text-slate-200 hover:bg-surface-container-high rounded-lg font-bold transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-primary text-on-primary hover:bg-primary-container rounded-lg font-bold transition-all shadow-md active:scale-95"
            >
              {editingDebt ? 'Save Changes' : 'Create Schedule'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
