const express = require('express');
const router = express.Router();
const expenseController = require('../controllers/expenseController');

router.post('/', expenseController.createExpense);
router.get('/user/:userId', expenseController.getUserExpenses);
router.patch('/:expenseId/status', expenseController.updateExpenseStatus);
router.delete('/:expenseId', expenseController.deleteExpense);

// Reports
router.get('/reports/category/:userId', expenseController.getSpendByCategory);
router.get('/reports/monthly/:userId', expenseController.getSpendByMonth);

module.exports = router;
