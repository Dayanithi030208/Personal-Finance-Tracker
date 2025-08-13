import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTransactions } from '../context/TransactionContext';
import SummaryCards from '../components/SummaryCards';
import TransactionsList from '../components/TransactionsList';
import Charts from '../components/Charts';
import AddTransactionModal from '../components/AddTransactionModal';
import Header from '../components/Header';
import PDFExport from '../components/PDFExport';

const Dashboard = () => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [dateFilter, setDateFilter] = useState('all');
  const [insights, setInsights] = useState([]);

  const { user } = useAuth();
  const { 
    transactions, 
    summary, 
    loading, 
    error, 
    getTransactions, 
    getSummary 
  } = useTransactions();
  const navigate = useNavigate();

  // Redirect if not logged in
  useEffect(() => {
    if (!user) {
      navigate('/login');
    }
  }, [user, navigate]);

  // Load data on component mount and when date filter changes
  useEffect(() => {
    if (user) {
      loadData();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, dateFilter]);

  // Generate insights when summary changes
  useEffect(() => {
    if (summary) {
      generateInsights();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [summary]);

  const loadData = async () => {
    const filters = getDateFilters(dateFilter);
    await Promise.all([
      getTransactions(filters),
      getSummary(filters)
    ]);
  };

  const getDateFilters = (filter) => {
    const now = new Date();
    const filters = {};

    switch (filter) {
      case 'today':
        filters.startDate = new Date(now.setHours(0, 0, 0, 0)).toISOString();
        filters.endDate = new Date(now.setHours(23, 59, 59, 999)).toISOString();
        break;
      case 'week':
        const weekStart = new Date(now.setDate(now.getDate() - now.getDay()));
        weekStart.setHours(0, 0, 0, 0);
        filters.startDate = weekStart.toISOString();
        break;
      case 'month':
        filters.startDate = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
        break;
      case 'year':
        filters.startDate = new Date(now.getFullYear(), 0, 1).toISOString();
        break;
      default:
        // 'all' - no date filters
        break;
    }

    return filters;
  };

  const generateInsights = () => {
    if (!summary || !summary.categoryBreakdown) return;

    const newInsights = [];
    
    // Top spending category
    if (summary.categoryBreakdown.length > 0) {
      const topCategory = summary.categoryBreakdown[0];
      const percentage = ((topCategory.total / summary.summary.totalExpenses) * 100).toFixed(1);
      newInsights.push(
        `${topCategory._id} is your highest expense category, accounting for ${percentage}% of your spending.`
      );
    }

    // Savings rate
    if (summary.summary.totalIncome > 0) {
      const savingsRate = ((summary.summary.balance / summary.summary.totalIncome) * 100).toFixed(1);
      if (savingsRate > 0) {
        newInsights.push(`Great job! You're saving ${savingsRate}% of your income.`);
      } else {
        newInsights.push(`You're spending ${Math.abs(savingsRate)}% more than you earn. Consider reviewing your expenses.`);
      }
    }

    // Monthly comparison (simplified)
    if (summary.monthlyData && summary.monthlyData.length >= 2) {
      const currentMonth = summary.monthlyData[summary.monthlyData.length - 1];
      const previousMonth = summary.monthlyData[summary.monthlyData.length - 2];
      
      if (currentMonth && previousMonth && currentMonth.type === 'expense' && previousMonth.type === 'expense') {
        const change = ((currentMonth.total - previousMonth.total) / previousMonth.total) * 100;
        if (Math.abs(change) > 10) {
          const direction = change > 0 ? 'increased' : 'decreased';
          newInsights.push(
            `Your expenses have ${direction} by ${Math.abs(change).toFixed(1)}% compared to last month.`
          );
        }
      }
    }

    setInsights(newInsights);
  };

  const handleTransactionAdded = () => {
    setShowAddModal(false);
    loadData(); // Reload data after adding transaction
  };

  if (loading && !transactions.length) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
            {error}
          </div>
        )}

        {/* Header Section */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Welcome back, {user?.name}!
              </h1>
              <p className="text-gray-600 mt-1">
                Here's your financial overview
              </p>
            </div>
            
            <div className="flex items-center gap-3">
              <select
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="input-field text-sm"
              >
                <option value="all">All Time</option>
                <option value="today">Today</option>
                <option value="week">This Week</option>
                <option value="month">This Month</option>
                <option value="year">This Year</option>
              </select>
              
              <button
                onClick={() => setShowAddModal(true)}
                className="btn-primary flex items-center gap-2"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Add Transaction
              </button>
            </div>
          </div>
        </div>

        {/* Summary Cards */}
        {summary && <SummaryCards summary={summary.summary} />}

        {/* Insights */}
        {insights.length > 0 && (
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Smart Insights</h2>
            <div className="space-y-3">
              {insights.map((insight, index) => (
                <div key={index} className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <svg className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <p className="text-blue-800">{insight}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Charts */}
        {summary && <Charts summary={summary} />}

        {/* Recent Transactions */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold text-gray-900">Recent Transactions</h2>
            <PDFExport 
              transactions={transactions}
              summary={summary?.summary}
              dateFilter={dateFilter}
            />
          </div>
          <TransactionsList 
            transactions={transactions.slice(0, 10)} 
            onTransactionUpdated={loadData}
          />
        </div>

        {/* Add Transaction Modal */}
        {showAddModal && (
          <AddTransactionModal
            onClose={() => setShowAddModal(false)}
            onTransactionAdded={handleTransactionAdded}
          />
        )}
      </main>
    </div>
  );
};

export default Dashboard;