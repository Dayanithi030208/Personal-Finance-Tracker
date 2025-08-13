import React, { createContext, useContext, useReducer } from 'react';
import axios from 'axios';

const TransactionContext = createContext();

// Initial state
const initialState = {
  transactions: [],
  summary: null,
  loading: false,
  error: null
};

// Transaction reducer
const transactionReducer = (state, action) => {
  switch (action.type) {
    case 'SET_LOADING':
      return {
        ...state,
        loading: action.payload
      };
    case 'SET_TRANSACTIONS':
      return {
        ...state,
        transactions: action.payload,
        loading: false,
        error: null
      };
    case 'SET_SUMMARY':
      return {
        ...state,
        summary: action.payload,
        loading: false,
        error: null
      };
    case 'ADD_TRANSACTION':
      return {
        ...state,
        transactions: [action.payload, ...state.transactions],
        loading: false,
        error: null
      };
    case 'UPDATE_TRANSACTION':
      return {
        ...state,
        transactions: state.transactions.map(t => 
          t._id === action.payload._id ? action.payload : t
        ),
        loading: false,
        error: null
      };
    case 'DELETE_TRANSACTION':
      return {
        ...state,
        transactions: state.transactions.filter(t => t._id !== action.payload),
        loading: false,
        error: null
      };
    case 'SET_ERROR':
      return {
        ...state,
        loading: false,
        error: action.payload
      };
    case 'CLEAR_ERROR':
      return {
        ...state,
        error: null
      };
    default:
      return state;
  }
};

// Transaction provider component
export const TransactionProvider = ({ children }) => {
  const [state, dispatch] = useReducer(transactionReducer, initialState);

  // Get all transactions
  const getTransactions = async (filters = {}) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const queryParams = new URLSearchParams(filters).toString();
      const response = await axios.get(`/transactions?${queryParams}`);
      dispatch({
        type: 'SET_TRANSACTIONS',
        payload: response.data.transactions
      });
      return { success: true, data: response.data };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to fetch transactions';
      dispatch({
        type: 'SET_ERROR',
        payload: message
      });
      return { success: false, error: message };
    }
  };

  // Get financial summary
  const getSummary = async (filters = {}) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const queryParams = new URLSearchParams(filters).toString();
      const response = await axios.get(`/transactions/summary?${queryParams}`);
      dispatch({
        type: 'SET_SUMMARY',
        payload: response.data
      });
      return { success: true, data: response.data };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to fetch summary';
      dispatch({
        type: 'SET_ERROR',
        payload: message
      });
      return { success: false, error: message };
    }
  };

  // Create transaction
  const createTransaction = async (transactionData) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const response = await axios.post('/transactions', transactionData);
      dispatch({
        type: 'ADD_TRANSACTION',
        payload: response.data.transaction
      });
      return { success: true, data: response.data };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to create transaction';
      dispatch({
        type: 'SET_ERROR',
        payload: message
      });
      return { success: false, error: message };
    }
  };

  // Update transaction
  const updateTransaction = async (id, transactionData) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const response = await axios.put(`/transactions/${id}`, transactionData);
      dispatch({
        type: 'UPDATE_TRANSACTION',
        payload: response.data.transaction
      });
      return { success: true, data: response.data };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to update transaction';
      dispatch({
        type: 'SET_ERROR',
        payload: message
      });
      return { success: false, error: message };
    }
  };

  // Delete transaction
  const deleteTransaction = async (id) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      await axios.delete(`/transactions/${id}`);
      dispatch({
        type: 'DELETE_TRANSACTION',
        payload: id
      });
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to delete transaction';
      dispatch({
        type: 'SET_ERROR',
        payload: message
      });
      return { success: false, error: message };
    }
  };

  // Clear error
  const clearError = () => {
    dispatch({ type: 'CLEAR_ERROR' });
  };

  const value = {
    transactions: state.transactions,
    summary: state.summary,
    loading: state.loading,
    error: state.error,
    getTransactions,
    getSummary,
    createTransaction,
    updateTransaction,
    deleteTransaction,
    clearError
  };

  return (
    <TransactionContext.Provider value={value}>
      {children}
    </TransactionContext.Provider>
  );
};

// Custom hook to use transaction context
export const useTransactions = () => {
  const context = useContext(TransactionContext);
  if (!context) {
    throw new Error('useTransactions must be used within a TransactionProvider');
  }
  return context;
};