import React from 'react';
import { deleteExpense } from '../services/api';

export default function ExpenseList({ userId, expenses, onExpenseDeleted }) {
  const handleDelete = async (expenseId) => {
    if (!window.confirm('Delete this expense?')) return;
    try {
      await deleteExpense(expenseId, userId);
      onExpenseDeleted(expenseId);
    } catch (err) {
      alert(err.response?.data?.error || 'Could not delete this expense.');
    }
  };

  return (
    <div className="card">
      <h2>Recent expenses</h2>
      {expenses.length === 0 ? (
        <p className="empty-state">No expenses logged yet. Add your first one on the left.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Title</th>
              <th>Category</th>
              <th>Date</th>
              <th>Amount</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {expenses.map((exp) => (
              <tr key={exp.expense_id}>
                <td>{exp.title}</td>
                <td>{exp.category}</td>
                <td>{new Date(exp.expense_date).toLocaleDateString()}</td>
                <td>${Number(exp.amount).toFixed(2)}</td>
                <td><span className={`status-pill status-${exp.status}`}>{exp.status}</span></td>
                <td>
                  <button className="delete-btn" onClick={() => handleDelete(exp.expense_id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
