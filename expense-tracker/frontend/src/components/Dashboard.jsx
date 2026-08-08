import React, { useEffect, useState } from 'react';
import { getSpendByCategory } from '../services/api';

export default function Dashboard({ userId, refreshKey }) {
  const [report, setReport] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    getSpendByCategory(userId)
      .then(({ data }) => { if (active) setReport(data); })
      .catch(() => { if (active) setReport([]); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [userId, refreshKey]);

  const total = report.reduce((sum, r) => sum + Number(r.totalSpent), 0);
  const maxSpent = Math.max(...report.map((r) => Number(r.totalSpent)), 1);

  return (
    <div className="card">
      <h2>Spending by category</h2>
      <div className="total-banner">
        <div style={{ fontSize: '0.8rem', opacity: 0.85 }}>Total tracked spend</div>
        <div className="amount">${total.toFixed(2)}</div>
      </div>

      {loading ? (
        <p className="empty-state">Loading…</p>
      ) : report.length === 0 ? (
        <p className="empty-state">Once you log expenses, category totals will appear here.</p>
      ) : (
        report.map((r) => (
          <div key={r.category} className="category-row">
            <div style={{ width: 120, fontSize: '0.85rem' }}>{r.category}</div>
            <div className="bar-track">
              <div
                className="bar-fill"
                style={{ width: `${(Number(r.totalSpent) / maxSpent) * 100}%` }}
              />
            </div>
            <div style={{ width: 80, textAlign: 'right', fontSize: '0.85rem' }}>
              ${Number(r.totalSpent).toFixed(2)}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
