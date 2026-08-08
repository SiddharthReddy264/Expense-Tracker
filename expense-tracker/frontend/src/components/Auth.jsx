import React, { useState } from 'react';
import { loginUser, registerUser } from '../services/api';

export default function Auth({ onAuthSuccess }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [form, setForm] = useState({ name: '', email: '', password: '', department: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'login') {
        const { data } = await loginUser({ email: form.email, password: form.password });
        onAuthSuccess(data.user, data.token);
      } else {
        const { data } = await registerUser(form);
        onAuthSuccess(data.user, null);
        setMode('login');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrap">
      <div className="card">
        <h2>{mode === 'login' ? 'Sign in' : 'Create your account'}</h2>
        <form onSubmit={handleSubmit}>
          {mode === 'register' && (
            <>
              <label>Full name</label>
              <input name="name" value={form.name} onChange={handleChange} required />
              <label>Department</label>
              <input name="department" value={form.department} onChange={handleChange} placeholder="Engineering" />
            </>
          )}
          <label>Email</label>
          <input type="email" name="email" value={form.email} onChange={handleChange} required />
          <label>Password</label>
          <input type="password" name="password" value={form.password} onChange={handleChange} required />

          {error && <div className="error-text">{error}</div>}

          <button className="btn" type="submit" disabled={loading} style={{ width: '100%' }}>
            {loading ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Register'}
          </button>
        </form>
        <p style={{ textAlign: 'center', marginTop: 14, fontSize: '0.85rem' }}>
          {mode === 'login' ? "Don't have an account? " : 'Already registered? '}
          <button className="btn-link" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
            {mode === 'login' ? 'Register' : 'Sign in'}
          </button>
        </p>
      </div>
    </div>
  );
}
