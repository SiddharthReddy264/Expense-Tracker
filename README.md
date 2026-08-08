# Employee Expense Tracker

A full-stack web app for submitting, categorizing, and tracking monthly business expenses.

**Stack:** React.js · Node.js/Express · MySQL · OOP (JavaScript classes with encapsulation)

## Features

- User registration/login with hashed passwords (bcrypt) and JWT auth
- Add, view, and delete expenses with category tagging and status (Pending/Approved/Rejected)
- Live dashboard that updates without page reloads as expenses are added or removed
- Aggregated spending reports per category and per month, powered by SQL `INNER JOIN` + `GROUP BY`
- `Expense` and `User` entities modeled as JavaScript classes using encapsulation (private fields + validated setters) so invalid data never reaches the database

## Project structure

```
expense-tracker/
├── backend/
│   ├── config/db.js          # MySQL connection pool
│   ├── models/
│   │   ├── User.js           # OOP User entity (encapsulated fields, validation)
│   │   └── Expense.js        # OOP Expense entity + aggregate SQL queries
│   ├── controllers/          # Request handlers
│   ├── routes/                # Express routes
│   ├── sql/schema.sql         # Database schema
│   └── server.js
└── frontend/
    └── src/
        ├── components/        # Auth, ExpenseForm, ExpenseList, Dashboard
        ├── services/api.js    # Axios API client
        └── App.jsx
```

## Setup

### 1. Database

```bash
mysql -u root -p < backend/sql/schema.sql
```

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env   # fill in your MySQL credentials
npm run dev             # starts on http://localhost:5000
```

### 3. Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm start                # starts on http://localhost:3000
```

## Key SQL query (category spending report)

```sql
SELECT c.name AS category, SUM(e.amount) AS totalSpent, COUNT(*) AS expenseCount
FROM expenses e
INNER JOIN categories c ON e.category_id = c.category_id
WHERE e.user_id = ?
GROUP BY c.name
ORDER BY totalSpent DESC;
```

## API endpoints

| Method | Endpoint                              | Description                     |
|--------|----------------------------------------|----------------------------------|
| POST   | /api/users/register                    | Register a new user             |
| POST   | /api/users/login                       | Log in, returns JWT              |
| POST   | /api/expenses                          | Create an expense                |
| GET    | /api/expenses/user/:userId             | List a user's expenses           |
| PATCH  | /api/expenses/:expenseId/status        | Update expense status            |
| DELETE | /api/expenses/:expenseId               | Delete an expense                |
| GET    | /api/expenses/reports/category/:userId | Spend by category (JOIN+GROUP)   |
| GET    | /api/expenses/reports/monthly/:userId  | Spend by month (JOIN+GROUP)      |

## License

MIT
