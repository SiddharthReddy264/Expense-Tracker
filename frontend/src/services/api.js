import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({ baseURL: API_BASE_URL });

// ---- Auth ----
export const registerUser = (data) => api.post('/users/register', data);
export const loginUser = (data) => api.post('/users/login', data);

// ---- Expenses ----
export const createExpense = (data) => api.post('/expenses', data);
export const getUserExpenses = (userId) => api.get(`/expenses/user/${userId}`);
export const deleteExpense = (expenseId, userId) =>
  api.delete(`/expenses/${expenseId}`, { data: { userId } });
export const updateExpenseStatus = (expenseId, status) =>
  api.patch(`/expenses/${expenseId}/status`, { status });

// ---- Reports ----
export const getSpendByCategory = (userId) => api.get(`/expenses/reports/category/${userId}`);
export const getSpendByMonth = (userId) => api.get(`/expenses/reports/monthly/${userId}`);

export default api;
