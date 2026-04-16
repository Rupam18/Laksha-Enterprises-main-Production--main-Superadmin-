import React, { useState, useEffect } from 'react';
import { Card, Button, LoadingSpinner } from '../../common';
import { FormGroup } from '../../forms';
import vendorPaymentApi from '../../../services/api/vendorPaymentApi';
import { formatCurrency, formatDate } from '../../../utils/helpers';
import { exportVendorLedgerToExcel } from '../../../utils/excelExport';

const VendorLedger = ({ vendorId, vendorName }) => {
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
    loadLedger();
    loadBankAccounts();
  }, [vendorId]);

  const loadBankAccounts = () => {
    // Load bank accounts from localStorage
    const stored = localStorage.getItem('bankAccounts');
    if (stored) {
      try {
        const accounts = JSON.parse(stored);
        setBankAccounts(Array.isArray(accounts) ? accounts : []);
      } catch (e) {
        setBankAccounts([]);
      }
    }
  };

  const handleAddBankAccount = () => {
    if (!bankAccountForm.accountName || !bankAccountForm.accountNumber || !bankAccountForm.bankName) {
      alert('Please fill in all required fields');
      return;
    }

    const newAccount = {
      id: Date.now().toString(),
      ...bankAccountForm,
    };

    const updatedAccounts = [...bankAccounts, newAccount];
    setBankAccounts(updatedAccounts);
    localStorage.setItem('bankAccounts', JSON.stringify(updatedAccounts));

    // Reset form
    setBankAccountForm({
      accountName: '',
      accountNumber: '',
      bankName: '',
      ifscCode: '',
      accountType: 'SAVINGS',
    });
    setShowBankAccountForm(false);
    alert('Bank account added successfully!');
  };

  const handleDeleteBankAccount = (accountId) => {
    if (!window.confirm('Are you sure you want to delete this bank account?')) {
      return;
    }

    const updatedAccounts = bankAccounts.filter(acc => acc.id !== accountId);
    setBankAccounts(updatedAccounts);
    localStorage.setItem('bankAccounts', JSON.stringify(updatedAccounts));
    alert('Bank account deleted successfully!');
  };

  const loadLedger = async () => {
    try {
      setLoading(true);
      const startDate = dateRange.startDate ? `${dateRange.startDate}T00:00:00` : null;
      const endDate = dateRange.endDate ? `${dateRange.endDate}T23:59:59` : null;
      
      console.log('Loading ledger for vendor:', vendorId);
      const response = await vendorPaymentApi.getVendorLedger(vendorId, startDate, endDate);
      console.log('Ledger response:', response);
      console.log('Response structure:', {
        hasData: !!response?.data,
        hasResponseData: !!response?.data?.responseData,
        dataKeys: response?.data ? Object.keys(response.data) : [],
      });
      
      // httpClient.get() already returns response.data, so response IS the data object
      const data = response?.responseData || response;
      console.log('Ledger data:', data);
      console.log('Ledger entries count:', data?.entries?.length || 0);
      console.log('First entry:', data?.entries?.[0]);
      
      setLedger(data);
    } catch (error) {
      console.error('Error loading vendor ledger:', error);
      console.error('Error response:', error.response);
      const errorMsg = error.response?.data?.responseMessage || error.message || 'Failed to load vendor ledger';
      alert(`Failed to load vendor ledger: ${errorMsg}`);
    } finally {
      setLoading(false);
    }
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
    exportVendorLedgerToExcel(ledger, vendorName);
  };

  const handleAddPayment = async () => {
    if (!paymentForm.paymentAmount || Number(paymentForm.paymentAmount) <= 0) {
      alert('Please enter a valid payment amount');
      return;
    }

    try {
      setSubmitting(true);
      const response = await vendorPaymentApi.createVendorPayment({
        vendorId: Number(vendorId),
        paymentAmount: Number(paymentForm.paymentAmount),
        paymentDate: `${paymentForm.paymentDate}T00:00:00`,
        paymentMode: paymentForm.paymentMode,
        referenceNumber: paymentForm.referenceNumber || null,
        remarks: paymentForm.remarks || null,
      });

      // Store bank account mapping in localStorage
      if (paymentForm.bankAccountId && response) {
        const paymentId = response?.data?.id || response?.responseData?.id || response?.id;
        if (paymentId) {
          const bankAccountMappings = JSON.parse(localStorage.getItem('paymentBankMappings') || '{}');
          bankAccountMappings[paymentId] = paymentForm.bankAccountId;
          localStorage.setItem('paymentBankMappings', JSON.stringify(bankAccountMappings));
        }
      }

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
      
      // Show success message after ledger is loaded
      alert('Payment added successfully! Check the ledger entries below.');
    } catch (error) {
      console.error('Error adding payment:', error);
      alert('Failed to add payment');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteEntry = async (entry) => {
    // Only allow deletion of payment entries, not purchases or opening balance
    if (entry.type !== 'VENDOR_PAYMENT' && entry.type !== 'PURCHASE_PAYMENT') {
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
      await vendorPaymentApi.deleteVendorPayment(entry.referenceId);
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
      // Handle array format from backend: [2025,11,8,0,0]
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
      case 'PURCHASE': return 'Purchase';
      case 'VENDOR_PAYMENT': return 'Direct Payment';
      case 'PURCHASE_PAYMENT': return 'Purchase Payment';
      default: return type;
    }
  };

  const getEntryTypeColor = (type) => {
    switch (type) {
      case 'OPENING_BALANCE': return 'text-gray-600';
      case 'PURCHASE': return 'text-red-600';
      case 'VENDOR_PAYMENT': return 'text-green-600';
      case 'PURCHASE_PAYMENT': return 'text-blue-600';
      default: return 'text-gray-600';
    }
  };

  const getBankAccountName = (paymentId) => {
    if (!paymentId) return '-';
    const bankAccountMappings = JSON.parse(localStorage.getItem('paymentBankMappings') || '{}');
    const bankAccountId = bankAccountMappings[paymentId];
    if (!bankAccountId) return '-';
    
    const account = bankAccounts.find(acc => acc.id === bankAccountId);
    return account ? `${account.accountName} (${account.bankName})` : '-';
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
        <p className="text-gray-500">Failed to load ledger</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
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
            <div className="text-sm font-medium text-red-600">Total Purchases</div>
            <div className="text-2xl font-bold text-red-900">
              {formatCurrency(ledger.totalPurchases || 0)}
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
              Direct: {formatCurrency(ledger.totalVendorPayments || 0)} | 
              Purchase: {formatCurrency(ledger.totalPurchasePayments || 0)}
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

      {/* Date Range Filter & Add Payment */}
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
                  placeholder="Transaction/Cheque number"
                />
              </FormGroup>
              <FormGroup label="Remarks" className="md:col-span-2">
                <textarea
                  value={paymentForm.remarks}
                  onChange={(e) => setPaymentForm(prev => ({ ...prev, remarks: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-gray-900"
                  placeholder="Optional remarks"
                  rows="2"
                />
              </FormGroup>
            </div>
            <div className="mt-4 flex gap-2">
              <Button onClick={handleAddPayment} disabled={submitting} variant="primary">
                {submitting ? 'Adding...' : 'Add Payment'}
              </Button>
              <Button onClick={() => setShowPaymentForm(false)} variant="secondary">
                Cancel
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Ledger Table */}
      <Card>
        <div className="p-4">
          <h3 className="text-lg font-semibold mb-4">Ledger Entries</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Description</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Bank Account</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Debit (₹)</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Credit (₹)</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Balance (₹)</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {ledger.entries && ledger.entries.length > 0 ? (
                  ledger.entries.map((entry, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm whitespace-nowrap bg-white" style={{ color: '#111827' }}>
                        <span style={{ color: '#111827', backgroundColor: '#ffffff', display: 'inline-block', minWidth: '80px' }}>
                          {formatLedgerDate(entry.date)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm whitespace-nowrap bg-white">
                        <span className={`font-medium ${getEntryTypeColor(entry.type)}`}>
                          {getEntryTypeLabel(entry.type)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900 bg-white">
                        {entry.description}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600 bg-white">
                        {(entry.type === 'VENDOR_PAYMENT' || entry.type === 'PURCHASE_PAYMENT') ? getBankAccountName(entry.referenceId) : '-'}
                      </td>
                      <td className="px-4 py-3 text-sm text-right text-red-600 font-medium whitespace-nowrap bg-white">
                        {entry.debit > 0 ? formatCurrency(entry.debit) : '-'}
                      </td>
                      <td className="px-4 py-3 text-sm text-right text-green-600 font-medium whitespace-nowrap bg-white">
                        {entry.credit > 0 ? formatCurrency(entry.credit) : '-'}
                      </td>
                      <td className="px-4 py-3 text-sm text-right font-bold whitespace-nowrap bg-white">
                        <span className={entry.balance >= 0 ? 'text-orange-600' : 'text-green-600'}>
                          {formatCurrency(Math.abs(entry.balance))}
                          {entry.balance < 0 ? ' (Advance)' : ''}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center whitespace-nowrap bg-white">
                        {(entry.type === 'VENDOR_PAYMENT' || entry.type === 'PURCHASE_PAYMENT') && entry.referenceId ? (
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
                    <td colSpan="8" className="px-4 py-8 text-center text-gray-500">
                      No ledger entries found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default VendorLedger;
