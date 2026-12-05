const mongoose = require('mongoose');
const Expense = require('../models/Expense');

// @route GET /api/expenses
const getExpenses = async (req, res, next) => {
  try {
    const { category, type, search, startDate, endDate } = req.query;
    const query = { user: req.user._id };

    if (category && category !== 'All') {
      query.category = category;
    }
    if (type && (type === 'expense' || type === 'income')) {
      query.type = type;
    }
    if (search && search.trim()) {
      query.title = { $regex: search.trim(), $options: 'i' };
    }
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const expenses = await Expense.find(query).sort({ date: -1, createdAt: -1 });
    res.status(200).json({ count: expenses.length, expenses });
  } catch (error) {
    next(error);
  }
};

// @route POST /api/expenses
const createExpense = async (req, res, next) => {
  try {
    const { title, amount, type, category, date, notes } = req.body;

    if (!title || amount === undefined || !category) {
      return res.status(400).json({ message: 'Title, amount, and category are required' });
    }

    if (Number(amount) <= 0) {
      return res.status(400).json({ message: 'Amount must be greater than 0' });
    }

    const expense = await Expense.create({
      user: req.user._id,
      title,
      amount: Number(amount),
      type: type === 'income' ? 'income' : 'expense',
      category,
      date: date ? new Date(date) : new Date(),
      notes,
    });

    res.status(201).json({ message: 'Transaction added', expense });
  } catch (error) {
    next(error);
  }
};

// @route PUT /api/expenses/:id
const updateExpense = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid transaction ID' });
    }

    const existing = await Expense.findOne({ _id: id, user: req.user._id });
    if (!existing) {
      return res.status(404).json({ message: 'Transaction not found' });
    }

    const { title, amount, type, category, date, notes } = req.body;
    if (amount !== undefined && Number(amount) <= 0) {
      return res.status(400).json({ message: 'Amount must be greater than 0' });
    }

    const updated = await Expense.findByIdAndUpdate(
      id,
      {
        ...(title !== undefined && { title }),
        ...(amount !== undefined && { amount: Number(amount) }),
        ...(type !== undefined && { type }),
        ...(category !== undefined && { category }),
        ...(date !== undefined && { date: new Date(date) }),
        ...(notes !== undefined && { notes }),
      },
      { new: true, runValidators: true }
    );

    res.status(200).json({ message: 'Transaction updated', expense: updated });
  } catch (error) {
    next(error);
  }
};

// @route DELETE /api/expenses/:id
const deleteExpense = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid transaction ID' });
    }

    const deleted = await Expense.findOneAndDelete({ _id: id, user: req.user._id });
    if (!deleted) {
      return res.status(404).json({ message: 'Transaction not found' });
    }

    res.status(200).json({ message: 'Transaction deleted', id });
  } catch (error) {
    next(error);
  }
};

// @route GET /api/expenses/summary
const getSummary = async (req, res, next) => {
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

    const monthlyItems = await Expense.find({
      user: req.user._id,
      date: { $gte: startOfMonth, $lte: endOfMonth },
    });

    let totalIncome = 0;
    let totalExpense = 0;
    const categoryTotals = {};

    for (const item of monthlyItems) {
      if (item.type === 'income') {
        totalIncome += item.amount;
      } else {
        totalExpense += item.amount;
        categoryTotals[item.category] = (categoryTotals[item.category] || 0) + item.amount;
      }
    }

    const budget = req.user.monthlyBudget || 0;
    const budgetUsedPercent = budget > 0 ? Number(((totalExpense / budget) * 100).toFixed(1)) : 0;
    const remainingBudget = budget - totalExpense;

    const categoryBreakdown = Object.entries(categoryTotals).map(([category, amount]) => ({
      category,
      amount,
    }));

    res.status(200).json({
      month: now.toLocaleString('en-US', { month: 'long', year: 'numeric' }),
      totalIncome,
      totalExpense,
      netBalance: totalIncome - totalExpense,
      monthlyBudget: budget,
      remainingBudget,
      budgetUsedPercent,
      alertLevel:
        budget > 0 && budgetUsedPercent >= 100
          ? 'exceeded'
          : budget > 0 && budgetUsedPercent >= 80
          ? 'warning'
          : 'healthy',
      categoryBreakdown,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getExpenses,
  createExpense,
  updateExpense,
  deleteExpense,
  getSummary,
};