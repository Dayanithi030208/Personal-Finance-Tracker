import React, { useState } from 'react';
import { useTransactions } from '../context/TransactionContext';

const EditTransactionModal = ({ transaction, onClose, onTransactionUpdated }) => {
  const [formData, setFormData] = useState({
    type: transaction.type,
    amount: transaction.amount.toString(),
    category: transaction.category,
    description: transaction.description || '',
    date: new Date(transaction.date).toISOString().split('T')[0]
  });
  const [formError, setFormError] = useState('');

  const { updateTransaction, loading, error } = useTransactions();

  const expenseCategories = [
    'Food & Dining', 'Shopping', 'Transportation', 'Bills & Utilities',
    'Healthcare', 'Entertainment', 'Travel', 'Education', 'Insurance',
    'Groceries', 'Gas', 'Rent', 'Mortgage', 'Other'
  ];

  const incomeCategories = [
    'Salary', 'Freelance', 'Investment', 'Bonus', 'Gift', 'Refund', 'Other'
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear form error when user starts typing
    if (formError) setFormError('');
  };

  const validateForm = () => {
    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      setFormError('Please enter a valid amount greater than 0');
      return false;
    }
    if (!formData.category.trim()) {
      setFormError('Please select or enter a category');
      return false;
    }
    if (!formData.date) {
      setFormError('Please select a date');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    const result = await updateTransaction(transaction._id, {
      ...formData,
      amount: parseFloat(formData.amount),
      category: formData.category.trim(),
      description: formData.description.trim()
    });

    if (result.success) {
      onTransactionUpdated();
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-900">
            Edit Transaction
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors duration-200"
          >
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          {(error || formError) && (
            <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
              {error || formError}
            </div>
          )}

          <div className="space-y-4">
            {/* Type Selection */}
            <div>
              <label className="label">Transaction Type</label>
              <div className="flex space-x-4">
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="type"
                    value="income"
                    checked={formData.type === 'income'}
                    onChange={handleChange}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                  />
                  <span className="ml-2 text-sm text-gray-700">Income</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="type"
                    value="expense"
                    checked={formData.type === 'expense'}
                    onChange={handleChange}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                  />
                  <span className="ml-2 text-sm text-gray-700">Expense</span>
                </label>
              </div>
            </div>

            {/* Amount */}
            <div>
              <label htmlFor="amount" className="label">
                Amount ($)
              </label>
              <input
                type="number"
                id="amount"
                name="amount"
                step="0.01"
                min="0"
                required
                className="input-field"
                placeholder="0.00"
                value={formData.amount}
                onChange={handleChange}
              />
            </div>

            {/* Category */}
            <div>
              <label htmlFor="category" className="label">
                Category
              </label>
              <select
                id="category"
                name="category"
                required
                className="input-field"
                value={formData.category}
                onChange={handleChange}
              >
                <option value="">Select a category</option>
                {(formData.type === 'expense' ? expenseCategories : incomeCategories).map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
              <input
                type="text"
                name="category"
                placeholder="Or enter custom category"
                className="input-field mt-2"
                value={formData.category}
                onChange={handleChange}
              />
            </div>

            {/* Description */}
            <div>
              <label htmlFor="description" className="label">
                Description (Optional)
              </label>
              <textarea
                id="description"
                name="description"
                rows={3}
                className="input-field resize-none"
                placeholder="Add notes about this transaction..."
                value={formData.description}
                onChange={handleChange}
              />
            </div>

            {/* Date */}
            <div>
              <label htmlFor="date" className="label">
                Date
              </label>
              <input
                type="date"
                id="date"
                name="date"
                required
                className="input-field"
                value={formData.date}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="flex space-x-3 pt-6">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Updating...' : 'Update Transaction'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditTransactionModal;