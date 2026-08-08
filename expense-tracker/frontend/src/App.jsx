import React, { useEffect, useState, useCallback } from 'react';
import Auth from './components/Auth';
import ExpenseForm from './components/ExpenseForm';
import ExpenseList from './components/ExpenseList';
import Dashboard from './components/Dashboard';
import { getUserExpenses } from './services/api';

export default function App() {
  const [user, setUser] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [refreshKey, setRefreshKey] = useState(0);

  const loadExpenses = useCallback((userId) => {
    getUserExpenses(userId)
      .then(({ data }) => setExpenses(data))
      .catch(() => setExpenses([]));
  }, []);

  useEffect(() => {
    if (user) loadExpenses(user.userId);
  }, [user, loadExpenses]);

  const handleAuthSuccess = (userData, token) => {
    if (token) localStorage.setItem('token', token);
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setUser(null);
    setExpenses([]);
  };

  const handleExpenseAdded = (expense) => {
    // Re-fetch so the joined category name comes from the server.
    loadExpenses(user.userId);
    setRefreshKey((k) => k + 1);
  };

  const handleExpenseDeleted = (expenseId) => {
    setExpenses((prev) => prev.filter((e) => e.expense_id !== expenseId));
    setRefreshKey((k) => k + 1);
  };

  if (!user) {
    return (
      <div className="app-shell">
        <div className="topbar">
          <h1>Employee Expense Tracker</h1>
        </div>
        <div className="container">
          <Auth onAuthSuccess={handleAuthSuccess} />
        </div>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <div className="topbar">
        <h1>Employee Expense Tracker</h1>
        <div>
          <span className="user-chip">{user.name} · {user.department}</span>
          <button className="logout-btn" onClick={handleLogout}>Sign out</button>
        </div>
      </div>
      <div className="container">
        <div className="grid">
          <div>
            <ExpenseForm userId={user.userId} onExpenseAdded={handleExpenseAdded} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <Dashboard userId={user.userId} refreshKey={refreshKey} />
            <ExpenseList userId={user.userId} expenses={expenses} onExpenseDeleted={handleExpenseDeleted} />
          </div>
        </div>
      </div>
    </div>
  );
}
