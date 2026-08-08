const db = require('../config/db');

const VALID_STATUSES = ['Pending', 'Approved', 'Rejected'];

/**
 * Expense entity.
 * Encapsulates validation rules so no invalid expense (negative amount,
 * missing title, bad date, etc.) can ever reach the database layer.
 */
class Expense {
  #userId;
  #categoryId;
  #title;
  #amount;
  #expenseDate;
  #notes;
  #status;

  constructor({ userId, categoryId, title, amount, expenseDate, notes = '', status = 'Pending' }) {
    this.setUserId(userId);
    this.setCategoryId(categoryId);
    this.setTitle(title);
    this.setAmount(amount);
    this.setExpenseDate(expenseDate);
    this.#notes = notes;
    this.setStatus(status);
  }

  // ---------- Validated setters ----------
  setUserId(userId) {
    if (!Number.isInteger(userId) || userId <= 0) {
      throw new Error('A valid userId is required.');
    }
    this.#userId = userId;
  }

  setCategoryId(categoryId) {
    if (!Number.isInteger(categoryId) || categoryId <= 0) {
      throw new Error('A valid categoryId is required.');
    }
    this.#categoryId = categoryId;
  }

  setTitle(title) {
    if (!title || title.trim().length < 3) {
      throw new Error('Title must be at least 3 characters long.');
    }
    this.#title = title.trim();
  }

  setAmount(amount) {
    const parsed = Number(amount);
    if (Number.isNaN(parsed) || parsed <= 0) {
      throw new Error('Amount must be a positive number.');
    }
    this.#amount = Math.round(parsed * 100) / 100; // normalize to 2 decimal places
  }

  setExpenseDate(date) {
    const parsedDate = new Date(date);
    if (Number.isNaN(parsedDate.getTime())) {
      throw new Error('A valid expense date is required.');
    }
    this.#expenseDate = parsedDate.toISOString().slice(0, 10); // YYYY-MM-DD
  }

  setStatus(status) {
    if (!VALID_STATUSES.includes(status)) {
      throw new Error(`Status must be one of: ${VALID_STATUSES.join(', ')}`);
    }
    this.#status = status;
  }

  // ---------- Getters ----------
  get userId() { return this.#userId; }
  get categoryId() { return this.#categoryId; }
  get title() { return this.#title; }
  get amount() { return this.#amount; }
  get expenseDate() { return this.#expenseDate; }
  get notes() { return this.#notes; }
  get status() { return this.#status; }

  toJSON() {
    return {
      userId: this.#userId,
      categoryId: this.#categoryId,
      title: this.#title,
      amount: this.#amount,
      expenseDate: this.#expenseDate,
      notes: this.#notes,
      status: this.#status,
    };
  }

  // ---------- Persistence ----------
  async save() {
    const [result] = await db.query(
      `INSERT INTO expenses (user_id, category_id, title, amount, expense_date, notes, status)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [this.userId, this.categoryId, this.title, this.amount, this.expenseDate, this.notes, this.status]
    );
    return { expenseId: result.insertId, ...this.toJSON() };
  }

  // ---------- Static queries ----------
  static async findAllByUser(userId) {
    const [rows] = await db.query(
      `SELECT e.expense_id, e.title, e.amount, e.expense_date, e.notes, e.status, c.name AS category
       FROM expenses e
       INNER JOIN categories c ON e.category_id = c.category_id
       WHERE e.user_id = ?
       ORDER BY e.expense_date DESC`,
      [userId]
    );
    return rows;
  }

  static async updateStatus(expenseId, status) {
    if (!VALID_STATUSES.includes(status)) {
      throw new Error(`Status must be one of: ${VALID_STATUSES.join(', ')}`);
    }
    await db.query('UPDATE expenses SET status = ? WHERE expense_id = ?', [status, expenseId]);
    return { expenseId, status };
  }

  static async delete(expenseId, userId) {
    const [result] = await db.query(
      'DELETE FROM expenses WHERE expense_id = ? AND user_id = ?',
      [expenseId, userId]
    );
    return result.affectedRows > 0;
  }

  /**
   * Aggregated spend per category for a user.
   * Uses INNER JOIN (expenses -> categories) + GROUP BY category.
   */
  static async spendByCategory(userId) {
    const [rows] = await db.query(
      `SELECT c.name AS category,
              SUM(e.amount) AS totalSpent,
              COUNT(*) AS expenseCount
       FROM expenses e
       INNER JOIN categories c ON e.category_id = c.category_id
       WHERE e.user_id = ?
       GROUP BY c.name
       ORDER BY totalSpent DESC`,
      [userId]
    );
    return rows;
  }

  /**
   * Aggregated monthly spend for a user.
   * Uses INNER JOIN (expenses -> users) + GROUP BY month.
   */
  static async spendByMonth(userId) {
    const [rows] = await db.query(
      `SELECT u.name,
              DATE_FORMAT(e.expense_date, '%Y-%m') AS month,
              SUM(e.amount) AS totalSpent
       FROM expenses e
       INNER JOIN users u ON e.user_id = u.user_id
       WHERE e.user_id = ?
       GROUP BY u.name, month
       ORDER BY month DESC`,
      [userId]
    );
    return rows;
  }
}

module.exports = Expense;
