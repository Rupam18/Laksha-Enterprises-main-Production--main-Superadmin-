import React, { useState } from 'react';
import { Card, Button, LoadingSpinner } from '../../common';
import httpClient from '../../../services/httpClient';
import { API_ENDPOINTS } from '../../../services/apiEndpoints';

const CustomerInvoice = ({ customerId, customerName }) => {
  const [dateRange, setDateRange] = useState({
    startDate: '',
    endDate: '',
  });
  const [saleType, setSaleType] = useState('all'); // all | wholesale | retail
  const [generating, setGenerating] = useState(false);

  const handleDateRangeChange = (field, value) => {
    setDateRange(prev => ({ ...prev, [field]: value }));
  };

  const handleGenerateInvoice = async () => {
    if (!dateRange.startDate || !dateRange.endDate) {
      alert('Please select both start and end dates');
      return;
    }

    try {
      setGenerating(true);

      // Fetch sales data and customer ledger
      const [wholesaleResp, retailResp, ledgerResp] = await Promise.all([
        httpClient.get(API_ENDPOINTS.SALES.BASE).catch(() => ({ data: [] })),
        httpClient.get(API_ENDPOINTS.RETAIL_SALES.BASE).catch(() => ({ data: [] })),
        httpClient.get(`/customers/${customerId}/ledger`, {
          params: {
            startDate: `${dateRange.startDate}T00:00:00`,
            endDate: `${dateRange.endDate}T23:59:59`
          }
        }).catch(() => ({ data: { entries: [] } }))
      ]);

      const wholesale = wholesaleResp?.data || wholesaleResp?.responseData || [];
      const retail = retailResp?.data || retailResp?.responseData || [];
      const ledgerData = ledgerResp?.responseData || ledgerResp?.data || ledgerResp || {};
      const ledgerEntries = ledgerData.entries || [];

      const normalizeDate = (v) => {
        if (!v) return null;
        if (Array.isArray(v)) {
          const [y, m, d, hh = 0, mm = 0, ss = 0] = v;
          if (y && m && d) return new Date(y, m - 1, d, hh, mm, ss);
          return null;
        }
        const d = new Date(v);
        return isNaN(d.getTime()) ? null : d;
      };

      const start = new Date(dateRange.startDate);
      const end = new Date(dateRange.endDate);
      end.setHours(23, 59, 59, 999);

      // Filter by customer and date range
      const filteredWholesale = wholesale.filter(s => {
        const saleDate = normalizeDate(s.saleDate);
        const matchesCustomer = String(s.customerId || s.customer?.id) === String(customerId);
        const matchesDate = saleDate && saleDate >= start && saleDate <= end;
        return matchesCustomer && matchesDate;
      });

      const filteredRetail = retail.filter(s => {
        const saleDate = normalizeDate(s.saleDate);
        const matchesCustomer = String(s.customerId || s.customer?.id) === String(customerId);
        const matchesDate = saleDate && saleDate <= end && saleDate >= start;
        return matchesCustomer && matchesDate;
      });

      // Apply sale type filter
      let salesData = [];
      if (saleType === 'all' || saleType === 'wholesale') {
        salesData = [...salesData, ...filteredWholesale.map(s => ({ ...s, type: 'Wholesale', entryType: 'sale' }))];
      }
      if (saleType === 'all' || saleType === 'retail') {
        salesData = [...salesData, ...filteredRetail.map(s => ({ ...s, type: 'Retail', entryType: 'sale' }))];
      }

      // Extract payment entries from ledger
      const paymentEntries = ledgerEntries
        .filter(entry => entry.type === 'CUSTOMER_PAYMENT' || entry.type === 'SALE_PAYMENT')
        .map(entry => ({
          date: normalizeDate(entry.date),
          type: entry.type === 'CUSTOMER_PAYMENT' ? 'Direct Payment' : 'Sale Payment',
          description: entry.description || '',
          paymentAmount: entry.credit || 0,
          entryType: 'payment'
        }));

      // Combine sales and payments
      const allEntries = [...salesData, ...paymentEntries];

      if (allEntries.length === 0) {
        alert('No sales or payments found for the selected date range and filters');
        return;
      }

      // Sort by date
      allEntries.sort((a, b) => {
        const dateA = a.entryType === 'sale' ? normalizeDate(a.saleDate) : a.date;
        const dateB = b.entryType === 'sale' ? normalizeDate(b.saleDate) : b.date;
        if (!dateA) return 1;
        if (!dateB) return -1;
        return dateA - dateB;
      });

      // Generate invoice HTML
      generateInvoiceHTML(allEntries, ledgerData);

    } catch (error) {
      console.error('Error generating invoice:', error);
      alert('Failed to generate invoice. Please try again.');
    } finally {
      setGenerating(false);
    }
  };

  const generateInvoiceHTML = (allEntries, ledgerData) => {
    const formatCurrency = (amount) => {
      return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 2,
      }).format(amount || 0);
    };

    const formatDate = (dateValue) => {
      const date = Array.isArray(dateValue)
        ? new Date(dateValue[0], dateValue[1] - 1, dateValue[2])
        : new Date(dateValue);
      return date.toLocaleDateString('en-GB');
    };

    // Calculate totals from ledger data
    const totalSalesAmount = ledgerData.totalSales || 0;
    const totalPayments = ledgerData.totalPayments || 0;
    const openingBalance = ledgerData.openingBalance || 0;
    const closingBalance = ledgerData.closingBalance || 0;

    let invoiceHTML = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Invoice - ${customerName}</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            margin: 20px;
            color: #333;
          }
          .invoice-header {
            text-align: center;
            margin-bottom: 30px;
            border-bottom: 3px solid #fdbd0a;
            padding-bottom: 20px;
          }
          .company-name {
            font-size: 28px;
            font-weight: bold;
            color: #601e00;
            margin-bottom: 5px;
          }
          .invoice-title {
            font-size: 24px;
            color: #fdbd0a;
            margin: 10px 0;
          }
          .invoice-info {
            display: flex;
            justify-content: space-between;
            margin-bottom: 30px;
          }
          .info-section {
            flex: 1;
          }
          .info-section h3 {
            color: #601e00;
            font-size: 14px;
            margin-bottom: 10px;
            text-transform: uppercase;
          }
          .info-section p {
            margin: 5px 0;
            font-size: 13px;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin: 20px 0;
          }
          th {
            background-color: #601e00;
            color: white;
            padding: 12px 8px;
            text-align: left;
            font-size: 12px;
            text-transform: uppercase;
          }
          td {
            padding: 10px 8px;
            border-bottom: 1px solid #ddd;
            font-size: 13px;
          }
          tr:nth-child(even) {
            background-color: #f9f9f9;
          }
          .text-right {
            text-align: right;
          }
          .text-center {
            text-align: center;
          }
          .totals-section {
            margin-top: 30px;
            float: right;
            width: 300px;
          }
          .totals-row {
            display: flex;
            justify-content: space-between;
            padding: 8px 0;
            border-bottom: 1px solid #ddd;
          }
          .totals-row.grand-total {
            font-size: 18px;
            font-weight: bold;
            color: #601e00;
            border-top: 2px solid #601e00;
            border-bottom: 2px solid #601e00;
            margin-top: 10px;
          }
          .footer {
            clear: both;
            margin-top: 80px;
            text-align: center;
            font-size: 12px;
            color: #666;
            border-top: 1px solid #ddd;
            padding-top: 20px;
          }
          @media print {
            body { margin: 0; }
            .no-print { display: none; }
          }
        </style>
      </head>
      <body>
        <div class="invoice-header">
          <div class="company-name">PoultryPro360</div>
          <div class="invoice-title">SALES INVOICE</div>
        </div>

        <div class="invoice-info">
          <div class="info-section">
            <h3>Bill To:</h3>
            <p><strong>${customerName}</strong></p>
          </div>
          <div class="info-section" style="text-align: right;">
            <h3>Invoice Details:</h3>
            <p><strong>Date:</strong> ${new Date().toLocaleDateString('en-GB')}</p>
            <p><strong>Period:</strong> ${dateRange.startDate} to ${dateRange.endDate}</p>
            <p><strong>Type:</strong> ${saleType === 'all' ? 'All Sales' : saleType === 'wholesale' ? 'Wholesale' : 'Retail'}</p>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Type</th>
              <th>Description</th>
              <th class="text-right">Quantity</th>
              <th class="text-right">Weight (kg)</th>
              <th class="text-right">Rate</th>
              <th class="text-right">Payment (₹)</th>
              <th class="text-right">Balance (₹)</th>
            </tr>
          </thead>
          <tbody>
    `;

    // Add opening balance if exists
    if (openingBalance !== 0) {
      invoiceHTML += `
            <tr style="background-color: #f0f0f0; font-weight: bold;">
              <td>${formatDate(dateRange.startDate)}</td>
              <td>Opening Balance</td>
              <td>Balance brought forward</td>
              <td class="text-right">-</td>
              <td class="text-right">-</td>
              <td class="text-right">-</td>
              <td class="text-right">${openingBalance < 0 ? formatCurrency(Math.abs(openingBalance)) : '-'}</td>
              <td class="text-right">${openingBalance > 0 ? formatCurrency(openingBalance) : '-'}</td>
            </tr>
      `;
    }

    allEntries.forEach(entry => {
      if (entry.entryType === 'sale') {
        // Sale entry
        const saleDate = Array.isArray(entry.saleDate)
          ? new Date(entry.saleDate[0], entry.saleDate[1] - 1, entry.saleDate[2])
          : new Date(entry.saleDate);
        
        invoiceHTML += `
            <tr>
              <td>${formatDate(saleDate)}</td>
              <td>${entry.type} Sale</td>
              <td>Sale #${entry.id || ''}</td>
              <td class="text-right">${entry.quantity || 0}</td>
              <td class="text-right">${(entry.totalWeight || 0).toFixed(2)}</td>
              <td class="text-right">${formatCurrency(entry.ratePerUnit || entry.actualRate || 0)}</td>
              <td class="text-right">-</td>
              <td class="text-right">${formatCurrency(entry.saleAmount || 0)}</td>
            </tr>
        `;
      } else {
        // Payment entry
        invoiceHTML += `
            <tr style="background-color: #f0fff0;">
              <td>${formatDate(entry.date)}</td>
              <td>${entry.type}</td>
              <td>${entry.description || 'Payment received'}</td>
              <td class="text-right">-</td>
              <td class="text-right">-</td>
              <td class="text-right">-</td>
              <td class="text-right">${formatCurrency(entry.paymentAmount)}</td>
              <td class="text-right">-</td>
            </tr>
        `;
      }
    });

    invoiceHTML += `
          </tbody>
        </table>

        <div class="totals-section">
          <div class="totals-row">
            <span>Opening Balance:</span>
            <span>${formatCurrency(openingBalance)}</span>
          </div>
          <div class="totals-row">
            <span>Total Sales:</span>
            <span>${formatCurrency(totalSalesAmount)}</span>
          </div>
          <div class="totals-row">
            <span>Total Payments:</span>
            <span>${formatCurrency(totalPayments)}</span>
          </div>
          <div class="totals-row grand-total">
            <span>Closing Balance:</span>
            <span>${formatCurrency(closingBalance)}</span>
          </div>
        </div>

        <div class="footer">
          <p>Thank you for your business!</p>
          <p>Generated on ${new Date().toLocaleString('en-GB')}</p>
        </div>

        <div class="no-print" style="text-align: center; margin-top: 30px;">
          <button onclick="window.print()" style="padding: 10px 20px; background-color: #601e00; color: white; border: none; border-radius: 5px; cursor: pointer; font-size: 14px;">
            Print Invoice
          </button>
          <button onclick="window.close()" style="padding: 10px 20px; background-color: #666; color: white; border: none; border-radius: 5px; cursor: pointer; font-size: 14px; margin-left: 10px;">
            Close
          </button>
        </div>
      </body>
      </html>
    `;

    // Open in new window
    const printWindow = window.open('', '_blank');
    printWindow.document.write(invoiceHTML);
    printWindow.document.close();
  };

  return (
    <div className="space-y-6">
      <Card>
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Generate Invoice</h3>
          <p className="text-sm text-gray-600 mt-1">
            Create an invoice for sales within a specific date range
          </p>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Start Date *
              </label>
              <input
                type="date"
                value={dateRange.startDate}
                onChange={(e) => handleDateRangeChange('startDate', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                End Date *
              </label>
              <input
                type="date"
                value={dateRange.endDate}
                onChange={(e) => handleDateRangeChange('endDate', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Sale Type
              </label>
              <select
                value={saleType}
                onChange={(e) => setSaleType(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="all">All Sales</option>
                <option value="wholesale">Wholesale Only</option>
                <option value="retail">Retail Only</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end">
            <Button
              onClick={handleGenerateInvoice}
              disabled={generating || !dateRange.startDate || !dateRange.endDate}
              variant="primary"
            >
              {generating ? 'Generating...' : 'Generate Invoice'}
            </Button>
          </div>
        </div>
      </Card>

      <Card>
        <div className="px-6 py-4">
          <h4 className="text-sm font-medium text-gray-700 mb-2">Instructions:</h4>
          <ul className="text-sm text-gray-600 space-y-1 list-disc list-inside">
            <li>Select a date range to include sales in the invoice</li>
            <li>Choose the type of sales to include (wholesale, retail, or both)</li>
            <li>Click "Generate Invoice" to create and preview the invoice</li>
            <li>The invoice will open in a new window where you can print or save it</li>
            <li>Invoice includes all sale details except profit information</li>
          </ul>
        </div>
      </Card>
    </div>
  );
};

export default CustomerInvoice;
