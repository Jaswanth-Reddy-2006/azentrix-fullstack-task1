import Transaction from '../models/Transaction.js';

// @desc    Create New Transaction
// @route   POST /api/transactions
// @access  Private
export const createTransaction = async (req, res) => {
  const { title, amount, type, category, date, notes } = req.body;

  try {
    if (!title || !amount || !type || !category || !date) {
      return res.status(400).json({ success: false, message: 'All required fields must be provided' });
    }

    if (amount <= 0) {
      return res.status(400).json({ success: false, message: 'Amount must be greater than zero' });
    }

    const transaction = await Transaction.create({
      userId: req.user._id,
      title,
      amount,
      type,
      category,
      date,
      notes,
    });

    return res.status(201).json({
      success: true,
      transaction,
    });
  } catch (error) {
    console.error('Create Transaction Error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error creating transaction' });
  }
};

// @desc    Get All Transactions for Current User
// @route   GET /api/transactions
// @access  Private
export const getTransactions = async (req, res) => {
  try {
    // Queries can be filtered by type, category, search query (title/notes)
    const { type, category, search } = req.query;
    const queryObj = { userId: req.user._id };

    if (type && type !== 'all') {
      queryObj.type = type;
    }

    if (category && category !== 'all') {
      queryObj.category = category;
    }

    if (search) {
      queryObj.$or = [
        { title: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } },
        { notes: { $regex: search, $options: 'i' } },
      ];
    }

    // Sort by date descending (latest first) by default
    const transactions = await Transaction.find(queryObj).sort({ date: -1, createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: transactions.length,
      transactions,
    });
  } catch (error) {
    console.error('Get Transactions Error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error fetching transactions' });
  }
};

// @desc    Get Specific Transaction
// @route   GET /api/transactions/:id
// @access  Private
export const getTransactionById = async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id);

    if (!transaction) {
      return res.status(404).json({ success: false, message: 'Transaction not found' });
    }

    // Verify owner
    if (transaction.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to access this record' });
    }

    return res.status(200).json({
      success: true,
      transaction,
    });
  } catch (error) {
    console.error('Get Transaction Error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error fetching transaction details' });
  }
};

// @desc    Update Transaction
// @route   PUT /api/transactions/:id
// @access  Private
export const updateTransaction = async (req, res) => {
  const { title, amount, type, category, date, notes } = req.body;

  try {
    let transaction = await Transaction.findById(req.params.id);

    if (!transaction) {
      return res.status(404).json({ success: false, message: 'Transaction not found' });
    }

    // Verify owner
    if (transaction.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to update this record' });
    }

    if (amount !== undefined && amount <= 0) {
      return res.status(400).json({ success: false, message: 'Amount must be greater than zero' });
    }

    // Update fields
    transaction.title = title || transaction.title;
    transaction.amount = amount !== undefined ? amount : transaction.amount;
    transaction.type = type || transaction.type;
    transaction.category = category || transaction.category;
    transaction.date = date || transaction.date;
    transaction.notes = notes !== undefined ? notes : transaction.notes;

    const updatedTransaction = await transaction.save();

    return res.status(200).json({
      success: true,
      transaction: updatedTransaction,
    });
  } catch (error) {
    console.error('Update Transaction Error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error updating transaction' });
  }
};

// @desc    Delete Transaction
// @route   DELETE /api/transactions/:id
// @access  Private
export const deleteTransaction = async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id);

    if (!transaction) {
      return res.status(404).json({ success: false, message: 'Transaction not found' });
    }

    // Verify owner
    if (transaction.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this record' });
    }

    // Delete using mongoose model method
    await Transaction.deleteOne({ _id: req.params.id });

    return res.status(200).json({
      success: true,
      message: 'Transaction deleted successfully',
    });
  } catch (error) {
    console.error('Delete Transaction Error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error deleting transaction' });
  }
};

// @desc    Clear All Transactions for Current User
// @route   DELETE /api/transactions
// @access  Private
export const clearTransactions = async (req, res) => {
  try {
    await Transaction.deleteMany({ userId: req.user._id });
    return res.status(200).json({
      success: true,
      message: 'All transaction records cleared successfully',
    });
  } catch (error) {
    console.error('Clear Transactions Error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error clearing transactions' });
  }
};
