import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import type { Transaction } from '../types';
import { useBudget } from '../context/BudgetContext';
import { useToast } from '../components/Toast';

// Pages
import { LandingPage } from '../pages/LandingPage';
import { Login } from '../pages/Login';
import { Register } from '../pages/Register';
import { ForgotPassword } from '../pages/ForgotPassword';
import { Dashboard } from '../pages/Dashboard';
import { Transactions } from '../pages/Transactions';
import { Analytics } from '../pages/Analytics';
import { Settings } from '../pages/Settings';
import { Profile } from '../pages/Profile';

// Layout & Guards
import { Layout } from '../components/Layout';
import { ProtectedRoute } from './ProtectedRoute';
import { GuestRoute } from './GuestRoute';
import { Modal } from '../components/Modal';
import { TransactionForm } from '../components/TransactionForm';
import { Button } from '../components/Button';

export const AppRouter: React.FC = () => {
  const { transactions, addTransaction, editTransaction, deleteTransaction } = useBudget();
  const { showToast } = useToast();

  // Selected Month State: initialized to current calendar month 'YYYY-MM'
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    return `${year}-${month}`;
  });

  const [searchQuery, setSearchQuery] = useState('');

  // Modals state
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [deletingTransactionId, setDeletingTransactionId] = useState<string | null>(null);

  // Modal Handlers
  const handleOpenAddModal = () => {
    setEditingTransaction(null);
    setIsFormModalOpen(true);
  };

  const handleOpenEditModal = (id: string) => {
    const tx = transactions.find((t) => t.id === id);
    if (tx) {
      setEditingTransaction(tx);
      setIsFormModalOpen(true);
    }
  };

  const handleOpenDeleteModal = (id: string) => {
    setDeletingTransactionId(id);
    setIsDeleteModalOpen(true);
  };

  const handleFormSubmit = async (formData: Omit<Transaction, 'id'>) => {
    try {
      if (editingTransaction) {
        await editTransaction(editingTransaction.id, formData);
        showToast('Transaction updated successfully!', 'success');
      } else {
        await addTransaction(formData);
        showToast('Transaction added successfully!', 'success');
        
        // Auto-set the active month to the date of transaction to show it in list
        const txMonth = formData.date.substring(0, 7);
        setSelectedMonth(txMonth);
      }
      setIsFormModalOpen(false);
      setEditingTransaction(null);
    } catch (err: any) {
      showToast(err.message || 'Failed to save transaction', 'error');
    }
  };

  const handleDeleteConfirm = async () => {
    if (deletingTransactionId) {
      try {
        await deleteTransaction(deletingTransactionId);
        showToast('Transaction deleted successfully!', 'success');
      } catch (err: any) {
        showToast(err.message || 'Failed to delete transaction', 'error');
      }
    }
    setIsDeleteModalOpen(false);
    setDeletingTransactionId(null);
  };

  return (
    <BrowserRouter>
      <Routes>
        {/* 1. Public Landing Page */}
        <Route path="/" element={<LandingPage />} />

        {/* 2. Guest-Only Auth Routes */}
        <Route
          path="/login"
          element={
            <GuestRoute>
              <Login />
            </GuestRoute>
          }
        />
        <Route
          path="/register"
          element={
            <GuestRoute>
              <Register />
            </GuestRoute>
          }
        />
        <Route
          path="/forgot-password"
          element={
            <GuestRoute>
              <ForgotPassword />
            </GuestRoute>
          }
        />

        {/* 3. Protected Dashboard Layout Routes */}
        <Route
          element={
            <ProtectedRoute>
              <Layout
                selectedMonth={selectedMonth}
                setSelectedMonth={setSelectedMonth}
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
              >
                <Outlet />
              </Layout>
            </ProtectedRoute>
          }
        >
          <Route
            path="/dashboard"
            element={
              <Dashboard
                selectedMonth={selectedMonth}
                onAddTransactionClick={handleOpenAddModal}
                onEditTransactionClick={handleOpenEditModal}
                onDeleteTransactionClick={handleOpenDeleteModal}
              />
            }
          />
          <Route
            path="/transactions"
            element={
              <Transactions
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                onAddTransactionClick={handleOpenAddModal}
                onEditTransactionClick={handleOpenEditModal}
                onDeleteTransactionClick={handleOpenDeleteModal}
              />
            }
          />
          <Route
            path="/analytics"
            element={
              <Analytics
                selectedMonth={selectedMonth}
                onAddTransactionClick={handleOpenAddModal}
              />
            }
          />
          <Route path="/settings" element={<Settings />} />
          <Route path="/profile" element={<Profile />} />
        </Route>

        {/* 4. Fallback Redirect */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {/* Global Transaction Modal */}
      <Modal
        isOpen={isFormModalOpen}
        onClose={() => {
          setIsFormModalOpen(false);
          setEditingTransaction(null);
        }}
        title={editingTransaction ? 'Edit Transaction Details' : 'Add New Transaction'}
        size="md"
      >
        <TransactionForm
          onSubmit={handleFormSubmit}
          initialValues={editingTransaction}
          onCancel={() => {
            setIsFormModalOpen(false);
            setEditingTransaction(null);
          }}
        />
      </Modal>

      {/* Global Delete Confirmation Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setDeletingTransactionId(null);
        }}
        title="Confirm Deletion"
        size="sm"
      >
        <div className="space-y-6">
          <p className="text-xs text-slate-500 leading-relaxed">
            Are you sure you want to delete this transaction record? This action is permanent and cannot be reverted.
          </p>
          <div className="flex gap-3">
            <Button
              variant="secondary"
              onClick={() => {
                setIsDeleteModalOpen(false);
                setDeletingTransactionId(null);
              }}
              className="flex-1 text-xs"
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={handleDeleteConfirm}
              className="flex-1 text-xs font-semibold cursor-pointer"
            >
              Delete Record
            </Button>
          </div>
        </div>
      </Modal>
    </BrowserRouter>
  );
};
export default AppRouter;
