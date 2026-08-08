import React, { useState } from 'react';
import { createExpense } from '../services/api';

const CATEGORIES = [
  { id: 1, name: 'Travel' },
  { id: 2, name: 'Food' },
  { id: 3, name: 'Office Supplies' },
  { id: 4, name: 'Software' },
  { id: 5, name: 'Accommodation' },
  { id: 6, name: 'Miscellaneous' },
];

export default function ExpenseForm({ userId, onExpenseAdded }) {
  const initialState = { title: '', amount: '', categoryId: 1, expenseDate: '', notes: '' };
  const [form, setForm] = useState(initialState);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const { data } = await createExpense({ ...form, userId });
      onExpenseAdded(data.expense);
      setForm(initialState);
    } catch (err) {
      setError(err.response?.data?.error || 'Could not save the expense.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="card">
      <h2>Log an expense</h2>
      <form onSubmit={handleSubmit}>
        <label>Title</label>
        <input name="title" value={form.title} onChange={handleChange} placeholder="Client dinner" required />

        <label>Amount ($)</label>
        <input type="number" step="0.01" min="0.01" name="amount" value={form.amount} onChange={handleChange} required />

        <label>Category</label>
        <select name="categoryId" value={form.categoryId} onChange={handleChange}>
          {CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>

        <label>Date</label>
        <input type="date" name="expenseDate" value={form.expenseDate} onChange={handleChange} required />

        <label>Notes (optional)</label>
        <textarea name="notes" rows="2" value={form.notes} onChange={handleChange} />

        {error && <div className="error-text">{error}</div>}

        <button className="btn" type="submit" disabled={submitting}>
          {submitting ? 'Saving…' : 'Add expense'}
        </button>
      </form>
    </div>
  );
}
