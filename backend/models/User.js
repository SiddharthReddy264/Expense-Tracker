const bcrypt = require('bcryptjs');
const db = require('../config/db');

/**
 * User entity.
 * Demonstrates encapsulation: raw fields are kept private (#prefixed) and
 * only exposed/mutated through getters and validated setters, so a User
 * object can never end up in an invalid state before it reaches the DB.
 */
class User {
  #name;
  #email;
  #passwordHash;
  #department;

  constructor({ name, email, passwordHash, department = 'General' }) {
    this.setName(name);
    this.setEmail(email);
    this.#passwordHash = passwordHash;
    this.#department = department;
  }

  // ---------- Validated setters (encapsulation) ----------
  setName(name) {
    if (!name || name.trim().length < 2) {
      throw new Error('Name must be at least 2 characters long.');
    }
    this.#name = name.trim();
  }

  setEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) {
      throw new Error('A valid email address is required.');
    }
    this.#email = email.toLowerCase().trim();
  }

  // ---------- Getters ----------
  get name() {
    return this.#name;
  }

  get email() {
    return this.#email;
  }

  get department() {
    return this.#department;
  }

  // ---------- Static factory: hashes password + validates before creating ----------
  static async create({ name, email, password, department }) {
    if (!password || password.length < 6) {
      throw new Error('Password must be at least 6 characters long.');
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const user = new User({ name, email, passwordHash, department });

    const [result] = await db.query(
      'INSERT INTO users (name, email, password_hash, department) VALUES (?, ?, ?, ?)',
      [user.name, user.email, user.#passwordHash, user.department]
    );

    return { userId: result.insertId, name: user.name, email: user.email, department: user.department };
  }

  static async findByEmail(email) {
    const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    return rows[0] || null;
  }

  static async findById(userId) {
    const [rows] = await db.query(
      'SELECT user_id, name, email, department, created_at FROM users WHERE user_id = ?',
      [userId]
    );
    return rows[0] || null;
  }

  static async verifyPassword(plainPassword, passwordHash) {
    return bcrypt.compare(plainPassword, passwordHash);
  }
}

module.exports = User;
