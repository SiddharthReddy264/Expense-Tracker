const Expense = require('../models/Expense');

exports.createExpense = async (req, res) => {
  try {
    const { userId, categoryId, title, amount, expenseDate, notes } = req.body;
    const expense = new Expense({
      userId: Number(userId),
      categoryId: Number(categoryId),
      title,
      amount,
      expenseDate,
      notes,
    });
    const saved = await expense.save();
    res.status(201).json({ message: 'Expense created.', expense: saved });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.getUserExpenses = async (req, res) => {
  try {
    const expenses = await Expense.findAllByUser(req.params.userId);
    res.json(expenses);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.updateExpenseStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const updated = await Expense.updateStatus(req.params.expenseId, status);
    res.json({ message: 'Status updated.', expense: updated });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.deleteExpense = async (req, res) => {
  try {
    const { userId } = req.body;
    const deleted = await Expense.delete(req.params.expenseId, userId);
    if (!deleted) return res.status(404).json({ error: 'Expense not found.' });
    res.json({ message: 'Expense deleted.' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Aggregated report: spend per category (INNER JOIN + GROUP BY)
exports.getSpendByCategory = async (req, res) => {
  try {
    const report = await Expense.spendByCategory(req.params.userId);
    res.json(report);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Aggregated report: spend per month (INNER JOIN + GROUP BY)
exports.getSpendByMonth = async (req, res) => {
  try {
    const report = await Expense.spendByMonth(req.params.userId);
    res.json(report);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};
