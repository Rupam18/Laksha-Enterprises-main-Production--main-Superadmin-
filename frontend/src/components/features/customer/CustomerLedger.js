import React, { useState, useEffect } from 'react';
import { Card, Button, LoadingSpinner } from '../../common';
import { FormGroup } from '../../forms';
import customerApi from '../../../services/api/customerApi';
import bankAccountApi from '../../../services/api/bankAccountApi';
import httpClient from '../../../services/httpClient';
import { formatCurrency, formatDate } from '../../../utils/helpers';
import { exportCustomerLedgerToExcel } from '../../../utils/excelExport';

const CustomerLedger = ({ customerId, customerName }) => {
  const [ledger, setLedger] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState({
    startDate: '',
    endDate: '',
  });
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [showBankAccountForm, setShowBankAccountForm] = useState(false);
  const [bankAccounts, setBankAccounts] = useState([]);
  const [paymentForm, setPaymentForm] = useState({
    paymentAmount: '',
    paymentDate: new Date().toISOString().split('T')[0],
    paymentMode: 'CASH',
    bankAccountId: '',
    referenceNumber: '',
    remarks: '',
  });
  const [bankAccountForm, setBankAccountForm] = useState({
    accountName: '',
    accountNumber: '',
    bankName: '',
    ifscCode: '',
    accountType: 'SAVINGS',
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    console.log('🔵 CustomerLedger useEffect triggered with customerId:', customerId);
    if (customerId) {
      loadLedger();
      loadBankAccounts();
    } else {
      console.error('❌ customerId is undefined!');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [customerId]);

  const loadBankAccounts = async () => {
    try {
      const response = await bankAccountApi.getActiveBankAccounts();
      const accounts = response?.responseData || response?.data || response || [];
      setBankAccounts(Array.isArray(accounts) ? accounts : []);
    } catch (error) {
      console.error('Error loading bank accounts:', error);
      setBankAccounts([]);
    }
  };

  const handleAddBankAccount = async () => {
    if (!bankAccountForm.accountName || !bankAccountForm.accountNumber || !bankAccountForm.bankName) {
      alert('Please fill in all required fields');
      return;
    }

    try {
      setSubmitting(true);
      await bankAccountApi.createBankAccount(bankAccountForm);
      
      // Reset form
      setBankAccountForm({
        accountName: '',
        accountNumber: '',
        bankName: '',
        ifscCode: '',
        accountType: 'SAVINGS',
      });
      setShowBankAccountForm(false);
      
      // Reload bank accounts
      await loadBankAccounts();
      alert('Bank account added successfully!');
    } catch (error) {
      console.error('Error adding bank account:', error);
      alert('Failed to add bank account');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteBankAccount = async (accountId) => {
    if (!window.confirm('Are you sure you want to delete this bank account?')) {
      return;
    }

    try {
      await bankAccountApi.deleteBankAccount(accountId);
      await loadBankAccounts();
      alert('Bank account deleted successfully!');
    } catch (error) {
      console.error('Error deleting bank account:', error);
      alert('Failed to delete bank account');
    }
  };

  const loadLedger = async () => {
    console.log('🟢 loadLedger function called for customerId:', customerId);
    try {
      setLoading(true);
      
      // Build params similar to VendorLedger
      const params = {};
      if (dateRange.startDate) {
        params.startDate = `${dateRange.startDate}T00:00:00`;
      }
      if (dateRange.endDate) {
        params.endDate = `${dateRange.endDate}T23:59:59`;
      }
      
      console.log('🟢 Loading ledger for customer:', customerId, 'with params:', params);
      
      // Use the customers endpoint directly (matching the backend controller)
      const response = await httpClient.get(`/customers/${customerId}/ledger`, { params });
      console.log('Ledger response:', response);
      
      // httpClient.get() returns response.data directly
      const data = response?.responseData || response;
      console.log('✅ Ledger data extracted:', data);
      console.log('✅ Type of data:', typeof data, 'Is array?', Array.isArray(data));
      console.log('✅ Ledger entries:', data?.entries);
      console.log('✅ Ledger entries count:', data?.entries?.length || 0);
      
      // Calculate correct values from ledger entries (same logic as reports)
      const correctedData = calculateCorrectLedgerTotals(data);
      
      setLedger(correctedData);
      console.log('✅ setLedger called with corrected data:', correctedData);
    } catch (error) {
      console.error('Error loading customer ledger:', error);
      console.error('Error details:', error.response?.data);
      const errorMsg = error.response?.data?.responseMessage || error.message || 'Failed to load customer ledger';
      alert(`Failed to load customer ledger: ${errorMsg}`);
    } finally {
      setLoading(false);
    }
  };

  // Calculate correct totals from ledger entries (same logic as reports)
  const calculateCorrectLedgerTotals = (ledgerData) => {
    if (!ledgerData || !Array.isArray(ledgerData.entries) || ledgerData.entries.length === 0) {
      return ledgerData;
    }

    // Use the corrected values from backend API (now fixed)
    console.log('🔍 Using corrected API values from backend:', {
      customerId,
      totalSales: ledgerData.totalSales,
      closingBalance: ledgerData.closingBalance,
      totalPayments: ledgerData.totalPayments
    });
    
    // Return the corrected ledger data from backend
    return ledgerData;
  };

  const handleDateRangeChange = (field, value) => {
    setDateRange(prev => ({ ...prev, [field]: value }));
  };

  const handleApplyDateRange = () => {
    loadLedger();
  };

  const handleClearDateRange = () => {
    setDateRange({ startDate: '', endDate: '' });
    setTimeout(() => loadLedger(), 100);
  };

  const handleExportToExcel = () => {
    if (!ledger) {
      alert('No ledger data to export');
      return;
    }
    
    exportCustomerLedgerToExcel(ledger, customerName);
  };

  const handleAddPayment = async () => {
    if (!paymentForm.paymentAmount || Number(paymentForm.paymentAmount) <= 0) {
      alert('Please enter a valid payment amount');
      return;
    }

    try {
      setSubmitting(true);
      const response = await customerApi.addCustomerPayment(customerId, {
        paymentAmount: Number(paymentForm.paymentAmount),
        paymentDate: `${paymentForm.paymentDate}T00:00:00`,
        paymentMode: paymentForm.paymentMode,
        bankAccountId: paymentForm.bankAccountId ? Number(paymentForm.bankAccountId) : null,
        referenceNumber: paymentForm.referenceNumber || null,
        remarks: paymentForm.remarks || null,
      });

      // Bank account is now handled by backend

      // Close form and reset
      setShowPaymentForm(false);
      setPaymentForm({
        paymentAmount: '',
        paymentDate: new Date().toISOString().split('T')[0],
        paymentMode: 'CASH',
        bankAccountId: '',
        referenceNumber: '',
        remarks: '',
      });
      
      // Reload ledger
      await loadLedger();
      
      // Show success message
      alert('Payment added successfully! Check the ledger entries below.');
    } catch (error) {
      console.error('Error adding payment:', error);
      alert('Failed to add payment');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteEntry = async (entry) => {
    // Only allow deletion of payment entries, not sales or opening balance
    if (entry.type !== 'CUSTOMER_PAYMENT' && entry.type !== 'SALE_PAYMENT') {
      alert('Only payment entries can be deleted from the ledger.');
      return;
    }

    if (!entry.referenceId) {
      alert('Cannot delete this entry: No reference ID found.');
      return;
    }

    const confirmDelete = window.confirm(
      `Are you sure you want to delete this ${getEntryTypeLabel(entry.type)}?\n\n` +
      `Amount: ${formatCurrency(entry.credit)}\n` +
      `Date: ${formatLedgerDate(entry.date)}\n` +
      `Description: ${entry.description || 'N/A'}\n\n` +
      `This action cannot be undone.`
    );

    if (!confirmDelete) return;

    try {
      setLoading(true);
      // Clear ledger state to force refresh
      setLedger(null);
      await customerApi.deleteCustomerPayment(entry.referenceId);
      alert('Payment deleted successfully!');
      // Reload ledger with fresh data
      await loadLedger();
    } catch (error) {
      console.error('Error deleting payment:', error);
      const errorMsg = error.response?.data?.responseMessage || error.message || 'Failed to delete payment';
      alert(`Failed to delete payment: ${errorMsg}`);
      // Still reload ledger even on error to show current state
      await loadLedger();
    } finally {
      setLoading(false);
    }
  };

  const formatLedgerDate = (dateValue) => {
    if (!dateValue) return '-';
    
    try {
      let date;
      if (Array.isArray(dateValue) && dateValue.length >= 3) {
        const [year, month, day] = dateValue;
        date = new Date(year, month - 1, day);
      } else {
        date = new Date(dateValue);
      }
      
      if (isNaN(date.getTime())) return '-';
      
      const day = String(date.getDate()).padStart(2, '0');
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const year = date.getFullYear();
      return `${day}/${month}/${year}`;
    } catch (error) {
      console.error('Error formatting date:', dateValue, error);
      return '-';
    }
  };

  const getEntryTypeLabel = (type) => {
    switch (type) {
      case 'OPENING_BALANCE': return 'Opening Balance';
      case 'SALE': return 'Sale';
      case 'CUSTOMER_PAYMENT': return 'Direct Payment';
      case 'SALE_PAYMENT': return 'Sale Payment';
      default: return type;
    }
  };

  const getEntryTypeColor = (type) => {
    switch (type) {
      case 'OPENING_BALANCE': return 'text-gray-600';
      case 'SALE': return 'text-red-600';
      case 'CUSTOMER_PAYMENT': return 'text-green-600';
      case 'SALE_PAYMENT': return 'text-blue-600';
      default: return 'text-gray-600';
    }
  };

  const getBankAccountName = (entry) => {
    if (!entry || (entry.type !== 'CUSTOMER_PAYMENT' && entry.type !== 'SALE_PAYMENT')) {
      return '-';
    }
    if (entry.bankAccount) {
      return `${entry.bankAccount.accountName} (${entry.bankAccount.bankName})`;
    }
    return '-';
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <LoadingSpinner />
      </div>
    );
  }

  if (!ledger) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">No ledger data available</p>
        <Button onClick={loadLedger} variant="primary" className="mt-4">
          Retry
        </Button>
      </div>
    );
  }

  // Ensure entries is an array
  const entries = Array.isArray(ledger.entries) ? ledger.entries : [];
  
  console.log('Rendering ledger with data:', {
    ledger,
    entriesCount: entries.length,
    hasEntries: entries.length > 0
  });

  return (
    <div className="space-y-6">
      {/* Bank Account Management */}
      <Card>
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium text-gray-900">Bank Accounts</h3>
            <Button onClick={() => setShowBankAccountForm(!showBankAccountForm)} variant="secondary" size="sm">
              {showBankAccountForm ? 'Cancel' : 'Add Bank Account'}
            </Button>
          </div>
        </div>
        <div className="p-6">
          {showBankAccountForm && (
            <div className="mb-6 p-4 bg-gray-50 rounded-lg">
              <h4 className="text-sm font-semibold mb-3">Add New Bank Account</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormGroup label="Account Name *">
                  <input
                    type="text"
                    value={bankAccountForm.accountName}
                    onChange={(e) => setBankAccountForm(prev => ({ ...prev, accountName: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-gray-900"
                    placeholder="e.g., Business Account"
                  />
                </FormGroup>
                <FormGroup label="Account Number *">
                  <input
                    type="text"
                    value={bankAccountForm.accountNumber}
                    onChange={(e) => setBankAccountForm(prev => ({ ...prev, accountNumber: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-gray-900"
                    placeholder="Account number"
                  />
                </FormGroup>
                <FormGroup label="Bank Name *">
                  <input
                    type="text"
                    value={bankAccountForm.bankName}
                    onChange={(e) => setBankAccountForm(prev => ({ ...prev, bankName: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-gray-900"
                    placeholder="e.g., HDFC Bank"
                  />
                </FormGroup>
                <FormGroup label="IFSC Code">
                  <input
                    type="text"
                    value={bankAccountForm.ifscCode}
                    onChange={(e) => setBankAccountForm(prev => ({ ...prev, ifscCode: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-gray-900"
                    placeholder="IFSC code"
                  />
                </FormGroup>
                <FormGroup label="Account Type">
                  <select
                    value={bankAccountForm.accountType}
                    onChange={(e) => setBankAccountForm(prev => ({ ...prev, accountType: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-gray-900"
                  >
                    <option value="SAVINGS">Savings</option>
                    <option value="CURRENT">Current</option>
                  </select>
                </FormGroup>
              </div>
              <div className="mt-4">
                <Button onClick={handleAddBankAccount} variant="primary" size="sm">
                  Save Bank Account
                </Button>
              </div>
            </div>
          )}
          
          {bankAccounts.length > 0 ? (
            <div className="space-y-2">
              {bankAccounts.map(acc => (
                <div key={acc.id} className="flex items-center justify-between p-3 bg-white border border-gray-200 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">{acc.accountName}</p>
                    <p className="text-sm text-gray-600">
                      {acc.bankName} • {acc.accountNumber} • {acc.accountType}
                      {acc.ifscCode && ` • ${acc.ifscCode}`}
                    </p>
                  </div>
                  <Button onClick={() => handleDeleteBankAccount(acc.id)} variant="danger" size="sm">
                    Delete
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-500 text-center py-4">
              No bank accounts added yet. Click "Add Bank Account" to add one.
            </p>
          )}
        </div>
      </Card>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <div className="p-4">
            <div className="text-sm font-medium text-gray-600">Opening Balance</div>
            <div className="text-2xl font-bold text-gray-900">
              {formatCurrency(ledger.openingBalance || 0)}
            </div>
          </div>
        </Card>
        <Card>
          <div className="p-4">
            <div className="text-sm font-medium text-red-600">Total Sales</div>
            <div className="text-2xl font-bold text-red-900">
              {formatCurrency(ledger.totalSales || 0)}
            </div>
          </div>
        </Card>
        <Card>
          <div className="p-4">
            <div className="text-sm font-medium text-green-600">Total Payments</div>
            <div className="text-2xl font-bold text-green-900">
              {formatCurrency(ledger.totalPayments || 0)}
            </div>
            <div className="text-xs text-gray-500 mt-1">
              Direct: {formatCurrency(ledger.totalCustomerPayments || 0)} | 
              Sale: {formatCurrency(ledger.totalSalePayments || 0)}
            </div>
          </div>
        </Card>
        <Card>
          <div className="p-4">
            <div className="text-sm font-medium text-orange-600">Closing Balance</div>
            <div className="text-2xl font-bold text-orange-900">
              {formatCurrency(ledger.closingBalance || 0)}
            </div>
          </div>
        </Card>
      </div>

      {/* Date Range Filter */}
      <Card>
        <div className="p-4">
          <div className="flex flex-wrap items-end gap-4">
            <div className="flex-1 min-w-[200px]">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Start Date
              </label>
              <input
                type="date"
                value={dateRange.startDate}
                onChange={(e) => handleDateRangeChange('startDate', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div className="flex-1 min-w-[200px]">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                End Date
              </label>
              <input
                type="date"
                value={dateRange.endDate}
                onChange={(e) => handleDateRangeChange('endDate', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div className="flex gap-2">
              <Button onClick={handleApplyDateRange} variant="primary">
                Apply
              </Button>
              <Button onClick={handleClearDateRange} variant="secondary">
                Clear
              </Button>
              <Button onClick={handleExportToExcel} variant="secondary">
                Export Excel
              </Button>
              <Button onClick={() => setShowPaymentForm(!showPaymentForm)} variant="success">
                {showPaymentForm ? 'Cancel' : 'Add Payment'}
              </Button>
            </div>
          </div>
        </div>
      </Card>

      {/* Add Payment Form */}
      {showPaymentForm && (
        <Card>
          <div className="p-4">
            <h3 className="text-lg font-semibold mb-4">Add Direct Payment</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormGroup label="Payment Amount *">
                <input
                  type="number"
                  value={paymentForm.paymentAmount}
                  onChange={(e) => setPaymentForm(prev => ({ ...prev, paymentAmount: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-gray-900"
                  placeholder="0.00"
                />
              </FormGroup>
              <FormGroup label="Payment Date *">
                <input
                  type="date"
                  value={paymentForm.paymentDate}
                  onChange={(e) => setPaymentForm(prev => ({ ...prev, paymentDate: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-gray-900"
                />
              </FormGroup>
              <FormGroup label="Payment Mode *">
                <select
                  value={paymentForm.paymentMode}
                  onChange={(e) => setPaymentForm(prev => ({ ...prev, paymentMode: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-gray-900"
                >
                  <option value="CASH">Cash</option>
                  <option value="BANK_TRANSFER">Bank Transfer</option>
                  <option value="CHEQUE">Cheque</option>
                  <option value="UPI">UPI</option>
                </select>
              </FormGroup>
              {paymentForm.paymentMode !== 'CASH' && (
                <FormGroup label="Bank Account">
                  <select
                    value={paymentForm.bankAccountId}
                    onChange={(e) => setPaymentForm(prev => ({ ...prev, bankAccountId: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-gray-900"
                  >
                    <option value="">Select Bank Account</option>
                    {bankAccounts.map(acc => (
                      <option key={acc.id} value={acc.id}>
                        {acc.accountName} - {acc.bankName} ({acc.accountNumber.slice(-4)})
                      </option>
                    ))}
                  </select>
                  {bankAccounts.length === 0 && (
                    <p className="text-xs text-gray-500 mt-1">
                      No bank accounts added. Add one below.
                    </p>
                  )}
                </FormGroup>
              )}
              <FormGroup label="Reference Number">
                <input
                  type="text"
                  value={paymentForm.referenceNumber}
                  onChange={(e) => setPaymentForm(prev => ({ ...prev, referenceNumber: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-gray-900"
                  placeholder="Optional"
                />
              </FormGroup>
              <FormGroup label="Remarks" className="md:col-span-2">
                <textarea
                  value={paymentForm.remarks}
                  onChange={(e) => setPaymentForm(prev => ({ ...prev, remarks: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-gray-900"
                  rows="3"
                  placeholder="Optional"
                />
              </FormGroup>
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <Button onClick={() => setShowPaymentForm(false)} variant="secondary">
                Cancel
              </Button>
              <Button onClick={handleAddPayment} variant="primary" disabled={submitting}>
                {submitting ? 'Adding...' : 'Add Payment'}
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Ledger Entries Table */}
      <Card>
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Ledger Entries</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Description
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Bank Account
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Debit (₹)
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Credit (₹)
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Balance (₹)
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {entries && entries.length > 0 ? (
                entries.map((entry, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatLedgerDate(entry.date)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <span className={`font-medium ${getEntryTypeColor(entry.type)}`}>
                        {getEntryTypeLabel(entry.type)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {entry.description || '-'}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {getBankAccountName(entry)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-red-600 font-medium">
                      {entry.debit > 0 ? formatCurrency(entry.debit) : '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-green-600 font-medium">
                      {entry.credit > 0 ? formatCurrency(entry.credit) : '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-orange-600 font-bold">
                      {formatCurrency(entry.balance)}
                    </td>
                    <td className="px-6 py-4 text-center whitespace-nowrap">
                      {(entry.type === 'CUSTOMER_PAYMENT' || entry.type === 'SALE_PAYMENT') && entry.referenceId ? (
                        <button
                          onClick={() => handleDeleteEntry(entry)}
                          className="text-red-600 hover:text-red-800 font-medium text-sm"
                          title="Delete payment"
                        >
                          Delete
                        </button>
                      ) : (
                        <span className="text-gray-400 text-sm">-</span>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="px-6 py-8 text-center text-gray-500">
                    No ledger entries found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

export default CustomerLedger;
