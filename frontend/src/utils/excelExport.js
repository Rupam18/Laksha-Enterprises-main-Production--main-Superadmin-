import * as XLSX from 'xlsx-js-style';
import { saveAs } from 'file-saver';

// Utility function to format currency for Excel
const formatCurrency = (amount) => {
  return amount ? parseFloat(amount).toFixed(2) : 0;
};

// Utility function to format date for Excel
const formatDate = (dateValue) => {
  if (!dateValue) return '';
  
  try {
    let date;
    // Handle array format from backend: [2025,10,11,0,0]
    if (Array.isArray(dateValue) && dateValue.length >= 3) {
      const [year, month, day] = dateValue;
      date = new Date(year, month - 1, day);
    } else {
      date = new Date(dateValue);
    }
    
    if (isNaN(date.getTime())) return '';
    return date.toLocaleDateString('en-IN');
  } catch (error) {
    return '';
  }
};

export const exportDailySalesToExcel = (dailySalesData, dailySalesGrouped, selectedDate) => {
  // Create a new workbook
  const workbook = XLSX.utils.book_new();
  
  // Define color styles
  const styles = {
    header: {
      fill: { fgColor: { rgb: "4472C4" } },
      font: { color: { rgb: "FFFFFF" }, bold: true, sz: 12 },
      alignment: { horizontal: "center", vertical: "center" },
      border: {
        top: { style: "thin", color: { rgb: "000000" } },
        bottom: { style: "thin", color: { rgb: "000000" } },
        left: { style: "thin", color: { rgb: "000000" } },
        right: { style: "thin", color: { rgb: "000000" } }
      }
    },
    purchaseHeader: {
      fill: { fgColor: { rgb: "70AD47" } },
      font: { color: { rgb: "FFFFFF" }, bold: true, sz: 11 },
      alignment: { horizontal: "center", vertical: "center" },
      border: {
        top: { style: "thin", color: { rgb: "000000" } },
        bottom: { style: "thin", color: { rgb: "000000" } },
        left: { style: "thin", color: { rgb: "000000" } },
        right: { style: "thin", color: { rgb: "000000" } }
      }
    },
    salesHeader: {
      fill: { fgColor: { rgb: "FFC000" } },
      font: { color: { rgb: "000000" }, bold: true, sz: 11 },
      alignment: { horizontal: "center", vertical: "center" },
      border: {
        top: { style: "thin", color: { rgb: "000000" } },
        bottom: { style: "thin", color: { rgb: "000000" } },
        left: { style: "thin", color: { rgb: "000000" } },
        right: { style: "thin", color: { rgb: "000000" } }
      }
    },
    dataCell: {
      alignment: { horizontal: "center", vertical: "center" },
      border: {
        top: { style: "thin", color: { rgb: "D0D0D0" } },
        bottom: { style: "thin", color: { rgb: "D0D0D0" } },
        left: { style: "thin", color: { rgb: "D0D0D0" } },
        right: { style: "thin", color: { rgb: "D0D0D0" } }
      }
    },
    totalRow: {
      fill: { fgColor: { rgb: "E2EFDA" } },
      font: { bold: true },
      alignment: { horizontal: "center", vertical: "center" },
      border: {
        top: { style: "medium", color: { rgb: "70AD47" } },
        bottom: { style: "medium", color: { rgb: "70AD47" } },
        left: { style: "thin", color: { rgb: "000000" } },
        right: { style: "thin", color: { rgb: "000000" } }
      }
    },
    profitPositive: {
      fill: { fgColor: { rgb: "C6EFCE" } },
      font: { color: { rgb: "006100" }, bold: true },
      alignment: { horizontal: "center", vertical: "center" },
      border: {
        top: { style: "thin", color: { rgb: "D0D0D0" } },
        bottom: { style: "thin", color: { rgb: "D0D0D0" } },
        left: { style: "thin", color: { rgb: "D0D0D0" } },
        right: { style: "thin", color: { rgb: "D0D0D0" } }
      }
    },
    profitNegative: {
      fill: { fgColor: { rgb: "FFC7CE" } },
      font: { color: { rgb: "9C0006" }, bold: true },
      alignment: { horizontal: "center", vertical: "center" },
      border: {
        top: { style: "thin", color: { rgb: "D0D0D0" } },
        bottom: { style: "thin", color: { rgb: "D0D0D0" } },
        left: { style: "thin", color: { rgb: "D0D0D0" } },
        right: { style: "thin", color: { rgb: "D0D0D0" } }
      }
    },
    titleCell: {
      fill: { fgColor: { rgb: "4472C4" } },
      font: { color: { rgb: "FFFFFF" }, bold: true, sz: 14 },
      alignment: { horizontal: "center", vertical: "center" }
    },
    dateCell: {
      fill: { fgColor: { rgb: "D5E3F0" } },
      font: { bold: true, sz: 12 },
      alignment: { horizontal: "center", vertical: "center" }
    }
  };

  // Create worksheet data
  const wsData = [];
  let currentRow = 0;

  // Title and Date Header
  wsData[currentRow] = [
    { v: 'LAKSHA ENTERPRISES - DAILY SALES REPORT', s: styles.titleCell },
    { v: '', s: styles.titleCell },
    { v: '', s: styles.titleCell },
    { v: '', s: styles.titleCell },
    { v: '', s: styles.titleCell },
    { v: '', s: styles.titleCell },
    { v: '', s: styles.titleCell },
    { v: '', s: styles.titleCell },
    { v: '', s: styles.titleCell },
    { v: '', s: styles.titleCell },
    { v: '', s: styles.titleCell }
  ];
  currentRow++;

  wsData[currentRow] = [
    { v: `DATE: ${formatDate(selectedDate)}`, s: styles.dateCell },
    { v: '', s: styles.dateCell },
    { v: '', s: styles.dateCell },
    { v: '', s: styles.dateCell },
    { v: '', s: styles.dateCell },
    { v: '', s: styles.dateCell },
    { v: '', s: styles.dateCell },
    { v: '', s: styles.dateCell },
    { v: '', s: styles.dateCell },
    { v: '', s: styles.dateCell },
    { v: '', s: styles.dateCell }
  ];
  currentRow += 2; // Skip a row

  // Process each purchase group
  Object.entries(dailySalesGrouped).forEach(([groupKey, group], groupIndex) => {
    if (group.purchaseInfo) {
      // Purchase Details Header
      wsData[currentRow] = [
        { v: `PURCHASE DETAILS - #${group.purchaseInfo.id}`, s: styles.purchaseHeader },
        { v: '', s: styles.purchaseHeader },
        { v: '', s: styles.purchaseHeader },
        { v: '', s: styles.purchaseHeader },
        { v: '', s: styles.purchaseHeader },
        { v: '', s: styles.purchaseHeader },
        { v: '', s: styles.purchaseHeader },
        { v: '', s: styles.purchaseHeader },
        { v: '', s: styles.purchaseHeader },
        { v: '', s: styles.purchaseHeader },
        { v: '', s: styles.purchaseHeader }
      ];
      currentRow++;

      // Purchase table headers
      wsData[currentRow] = [
        { v: 'Date', s: styles.purchaseHeader },
        { v: 'Vendor Name', s: styles.purchaseHeader },
        { v: 'Quantity', s: styles.purchaseHeader },
        { v: 'Weight (kg)', s: styles.purchaseHeader },
        { v: 'Rate', s: styles.purchaseHeader },
        { v: 'Amount', s: styles.purchaseHeader },
        { v: 'Pune Rate', s: styles.purchaseHeader },
        { v: 'Lifting', s: styles.purchaseHeader },
        { v: "Today's Shrinkage (kg)", s: styles.purchaseHeader },
        { v: "Today's Shrinkage %", s: styles.purchaseHeader },
        { v: "Today's Shrinkage Amount", s: styles.purchaseHeader },
        { v: '', s: styles.purchaseHeader }
      ];
      currentRow++;

      // Get shrinkage from first sale (all sales on same day have same shrinkage)
      const firstSale = group.sales && group.sales.length > 0 ? group.sales[0] : null;
      const shrinkageAmount = firstSale ? parseFloat(firstSale.shrinkageAmount || 0) : 0;
      const weightShrinkage = firstSale ? parseFloat(firstSale.weightShrinkage || 0) : 0;
      const shrinkagePercentage = firstSale ? parseFloat(firstSale.shrinkagePercentage || 0) : 0;
      
      // Purchase data
      wsData[currentRow] = [
        { v: formatDate(group.purchaseInfo.purchaseDate), s: styles.dataCell },
        { v: group.purchaseInfo.vendorName || 'Unknown', s: styles.dataCell },
        { v: `${group.purchaseInfo.quantity || 0} birds`, s: styles.dataCell },
        { v: formatCurrency(group.purchaseInfo.totalWeight), s: styles.dataCell },
        { v: formatCurrency(group.purchaseInfo.ratePerUnit), s: styles.dataCell },
        { v: formatCurrency(group.purchaseInfo.totalAmount), s: styles.dataCell },
        { v: formatCurrency(group.purchaseInfo.puneRate), s: styles.dataCell },
        { v: formatCurrency(group.purchaseInfo.lifting), s: styles.dataCell },
        { v: weightShrinkage > 0 ? `${weightShrinkage.toFixed(2)} kg` : '-', s: weightShrinkage > 0 ? styles.profitNegative : styles.dataCell },
        { v: shrinkagePercentage > 0 ? `${shrinkagePercentage.toFixed(2)}%` : '-', s: styles.dataCell },
        { v: formatCurrency(shrinkageAmount), s: shrinkageAmount > 0 ? styles.profitNegative : styles.dataCell },
        { v: '', s: styles.dataCell }
      ];
      currentRow += 2; // Skip a row
    }

    // Sales Entries Header
    wsData[currentRow] = [
      { v: `RETAIL SALES ENTRIES (${group.sales.length} entries)`, s: styles.salesHeader },
      { v: '', s: styles.salesHeader },
      { v: '', s: styles.salesHeader },
      { v: '', s: styles.salesHeader },
      { v: '', s: styles.salesHeader },
      { v: '', s: styles.salesHeader },
      { v: '', s: styles.salesHeader },
      { v: '', s: styles.salesHeader },
      { v: '', s: styles.salesHeader },
      { v: '', s: styles.salesHeader },
      { v: '', s: styles.salesHeader }
    ];
    currentRow++;

    // Sales table headers
    wsData[currentRow] = [
      { v: 'Customer', s: styles.salesHeader },
      { v: 'Qty', s: styles.salesHeader },
      { v: 'Weight', s: styles.salesHeader },
      { v: 'Paper Rate', s: styles.salesHeader },
      { v: 'Minus', s: styles.salesHeader },
      { v: 'Actual Rate', s: styles.salesHeader },
      { v: 'Amount', s: styles.salesHeader },
      { v: 'LIF Rate', s: styles.salesHeader },
      { v: 'LIF Amount', s: styles.salesHeader },
      { v: 'Profit', s: styles.salesHeader },
      { v: 'Payment', s: styles.salesHeader }
    ];
    currentRow++;

    // Sales data
    group.sales.forEach(sale => {
      const profit = parseFloat(sale.difference || 0);
      
      wsData[currentRow] = [
        { v: sale.customerName || `Customer ${sale.customerId}`, s: styles.dataCell },
        { v: sale.quantity || 0, s: styles.dataCell },
        { v: formatCurrency(sale.totalWeight), s: styles.dataCell },
        { v: formatCurrency(sale.paperRate), s: styles.dataCell },
        { v: formatCurrency(sale.minusRate), s: styles.dataCell },
        { v: formatCurrency(sale.actualRate), s: styles.dataCell },
        { v: formatCurrency(sale.amount), s: styles.dataCell },
        { v: formatCurrency(sale.lifRate), s: styles.dataCell },
        { v: formatCurrency(sale.lifAmount), s: styles.dataCell },
        { v: formatCurrency(profit), s: profit >= 0 ? styles.profitPositive : styles.profitNegative },
        { v: sale.paymentStatus || 'PENDING', s: styles.dataCell }
      ];
      currentRow++;
    });

    // Totals row
    const totalQuantity = group.sales.reduce((sum, sale) => sum + (sale.quantity || 0), 0);
    const totalWeight = group.sales.reduce((sum, sale) => sum + (sale.totalWeight || 0), 0);
    const totalAmount = group.sales.reduce((sum, sale) => sum + (sale.amount || 0), 0);
    const totalProfit = group.sales.reduce((sum, sale) => sum + (sale.difference || 0), 0);
    // Get shrinkage from first sale only (same as Purchase Details section)
    const firstSale = group.sales && group.sales.length > 0 ? group.sales[0] : null;
    const totalShrinkage = (firstSale && firstSale.shrinkageAmount) ? firstSale.shrinkageAmount : 0;
    const totalNetProfit = totalProfit - totalShrinkage;

    wsData[currentRow] = [
      { v: `TOTAL (${group.sales.length})`, s: styles.totalRow },
      { v: totalQuantity, s: styles.totalRow },
      { v: formatCurrency(totalWeight), s: styles.totalRow },
      { v: '-', s: styles.totalRow },
      { v: '-', s: styles.totalRow },
      { v: '-', s: styles.totalRow },
      { v: formatCurrency(totalAmount), s: styles.totalRow },
      { v: '-', s: styles.totalRow },
      { v: '-', s: styles.totalRow },
      { v: formatCurrency(totalProfit), s: totalProfit >= 0 ? styles.profitPositive : styles.profitNegative },
      { v: '-', s: styles.totalRow }
    ];
    currentRow++;

    // Add shrinkage deduction row if there's shrinkage
    if (totalShrinkage > 0) {
      wsData[currentRow] = [
        { v: 'LESS: SHRINKAGE', s: styles.totalRow },
        { v: '', s: styles.totalRow },
        { v: '', s: styles.totalRow },
        { v: '', s: styles.totalRow },
        { v: '', s: styles.totalRow },
        { v: '', s: styles.totalRow },
        { v: '', s: styles.totalRow },
        { v: '', s: styles.totalRow },
        { v: '', s: styles.totalRow },
        { v: formatCurrency(totalShrinkage), s: styles.profitNegative },
        { v: '', s: styles.totalRow }
      ];
      currentRow++;

      wsData[currentRow] = [
        { v: 'NET PROFIT', s: styles.totalRow },
        { v: '', s: styles.totalRow },
        { v: '', s: styles.totalRow },
        { v: '', s: styles.totalRow },
        { v: '', s: styles.totalRow },
        { v: '', s: styles.totalRow },
        { v: '', s: styles.totalRow },
        { v: '', s: styles.totalRow },
        { v: '', s: styles.totalRow },
        { v: formatCurrency(totalNetProfit), s: totalNetProfit >= 0 ? styles.profitPositive : styles.profitNegative },
        { v: '', s: styles.totalRow }
      ];
      currentRow++;
    }

    currentRow += 2; // Skip rows between groups
  });

  // Create worksheet
  const worksheet = XLSX.utils.aoa_to_sheet(wsData, { skipHeader: true });

  // Set column widths
  worksheet['!cols'] = [
    { wch: 20 }, // Customer/Description
    { wch: 8 },  // Quantity
    { wch: 12 }, // Weight
    { wch: 12 }, // Paper Rate
    { wch: 10 }, // Minus
    { wch: 12 }, // Actual Rate
    { wch: 15 }, // Amount
    { wch: 10 }, // LIF Rate
    { wch: 12 }, // LIF Amount
    { wch: 12 }, // Profit
    { wch: 12 }  // Payment
  ];

  // Merge cells for headers
  worksheet['!merges'] = [
    { s: { r: 0, c: 0 }, e: { r: 0, c: 10 } }, // Title row
    { s: { r: 1, c: 0 }, e: { r: 1, c: 10 } }  // Date row
  ];

  // Add the worksheet to workbook
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Daily Sales Report');

  // Generate Excel file and download
  const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
  const data = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  
  const fileName = `Daily_Sales_Report_${selectedDate.replace(/-/g, '_')}.xlsx`;
  saveAs(data, fileName);
};

export const exportVendorLedgerToExcel = (ledgerData, vendorName) => {
  const workbook = XLSX.utils.book_new();
  
  // Define styles
  const styles = {
    header: {
      fill: { fgColor: { rgb: "4472C4" } },
      font: { color: { rgb: "FFFFFF" }, bold: true, sz: 12 },
      alignment: { horizontal: "center", vertical: "center" },
      border: {
        top: { style: "thin", color: { rgb: "000000" } },
        bottom: { style: "thin", color: { rgb: "000000" } },
        left: { style: "thin", color: { rgb: "000000" } },
        right: { style: "thin", color: { rgb: "000000" } }
      }
    },
    summaryLabel: {
      font: { bold: true, sz: 11 },
      alignment: { horizontal: "left" }
    },
    summaryValue: {
      font: { sz: 11 },
      alignment: { horizontal: "right" },
      numFmt: '₹#,##0.00'
    },
    dataCell: {
      alignment: { horizontal: "left", vertical: "center" },
      border: {
        top: { style: "thin", color: { rgb: "CCCCCC" } },
        bottom: { style: "thin", color: { rgb: "CCCCCC" } },
        left: { style: "thin", color: { rgb: "CCCCCC" } },
        right: { style: "thin", color: { rgb: "CCCCCC" } }
      }
    },
    debitCell: {
      alignment: { horizontal: "right", vertical: "center" },
      font: { color: { rgb: "C00000" } },
      numFmt: '₹#,##0.00',
      border: {
        top: { style: "thin", color: { rgb: "CCCCCC" } },
        bottom: { style: "thin", color: { rgb: "CCCCCC" } },
        left: { style: "thin", color: { rgb: "CCCCCC" } },
        right: { style: "thin", color: { rgb: "CCCCCC" } }
      }
    },
    creditCell: {
      alignment: { horizontal: "right", vertical: "center" },
      font: { color: { rgb: "00B050" } },
      numFmt: '₹#,##0.00',
      border: {
        top: { style: "thin", color: { rgb: "CCCCCC" } },
        bottom: { style: "thin", color: { rgb: "CCCCCC" } },
        left: { style: "thin", color: { rgb: "CCCCCC" } },
        right: { style: "thin", color: { rgb: "CCCCCC" } }
      }
    },
    balanceCell: {
      alignment: { horizontal: "right", vertical: "center" },
      font: { bold: true, color: { rgb: "FF6600" } },
      numFmt: '₹#,##0.00',
      border: {
        top: { style: "thin", color: { rgb: "CCCCCC" } },
        bottom: { style: "thin", color: { rgb: "CCCCCC" } },
        left: { style: "thin", color: { rgb: "CCCCCC" } },
        right: { style: "thin", color: { rgb: "CCCCCC" } }
      }
    }
  };
  
  const data = [];
  let currentRow = 0;
  
  // Title
  data[currentRow] = [
    { v: `Vendor Ledger - ${vendorName}`, s: { font: { bold: true, sz: 16 }, alignment: { horizontal: "center" } } }
  ];
  currentRow += 2;
  
  // Summary Section
  data[currentRow] = [
    { v: 'Opening Balance:', s: styles.summaryLabel },
    { v: ledgerData.openingBalance || 0, s: styles.summaryValue }
  ];
  currentRow++;
  
  data[currentRow] = [
    { v: 'Total Purchases:', s: styles.summaryLabel },
    { v: ledgerData.totalPurchases || 0, s: styles.summaryValue }
  ];
  currentRow++;
  
  data[currentRow] = [
    { v: 'Total Payments:', s: styles.summaryLabel },
    { v: ledgerData.totalPayments || 0, s: styles.summaryValue }
  ];
  currentRow++;
  
  data[currentRow] = [
    { v: '  - Direct Payments:', s: styles.summaryLabel },
    { v: ledgerData.totalVendorPayments || 0, s: styles.summaryValue }
  ];
  currentRow++;
  
  data[currentRow] = [
    { v: '  - Purchase Payments:', s: styles.summaryLabel },
    { v: ledgerData.totalPurchasePayments || 0, s: styles.summaryValue }
  ];
  currentRow++;
  
  data[currentRow] = [
    { v: 'Closing Balance:', s: { ...styles.summaryLabel, font: { bold: true, sz: 12, color: { rgb: "FF6600" } } } },
    { v: ledgerData.closingBalance || 0, s: { ...styles.summaryValue, font: { bold: true, sz: 12, color: { rgb: "FF6600" } } } }
  ];
  currentRow += 2;
  
  // Ledger Table Header
  data[currentRow] = [
    { v: 'Date', s: styles.header },
    { v: 'Type', s: styles.header },
    { v: 'Description', s: styles.header },
    { v: 'Bank Account', s: styles.header },
    { v: 'Debit (₹)', s: styles.header },
    { v: 'Credit (₹)', s: styles.header },
    { v: 'Balance (₹)', s: styles.header }
  ];
  currentRow++;
  
  // Helper to format array dates
  const formatLedgerDate = (dateValue) => {
    if (!dateValue) return '';
    try {
      let date;
      if (Array.isArray(dateValue) && dateValue.length >= 3) {
        const [year, month, day] = dateValue;
        date = new Date(year, month - 1, day);
      } else {
        date = new Date(dateValue);
      }
      if (isNaN(date.getTime())) return '';
      return date.toLocaleDateString('en-IN');
    } catch (error) {
      return '';
    }
  };
  
  // Helper to get bank account name
  const getBankAccountName = (entry) => {
    if (entry.type !== 'VENDOR_PAYMENT' && entry.type !== 'PURCHASE_PAYMENT') {
      return '-';
    }
    if (entry.bankAccount) {
      return `${entry.bankAccount.accountName} (${entry.bankAccount.bankName})`;
    }
    return '-';
  };
  
  // Ledger Entries
  if (ledgerData.entries && ledgerData.entries.length > 0) {
    ledgerData.entries.forEach(entry => {
      const typeLabel = {
        'OPENING_BALANCE': 'Opening Balance',
        'PURCHASE': 'Purchase',
        'VENDOR_PAYMENT': 'Direct Payment',
        'PURCHASE_PAYMENT': 'Purchase Payment'
      }[entry.type] || entry.type;
      
      data[currentRow] = [
        { v: formatLedgerDate(entry.date), s: styles.dataCell },
        { v: typeLabel, s: styles.dataCell },
        { v: entry.description || '', s: styles.dataCell },
        { v: getBankAccountName(entry), s: styles.dataCell },
        { v: entry.debit || 0, s: styles.debitCell },
        { v: entry.credit || 0, s: styles.creditCell },
        { v: entry.balance || 0, s: styles.balanceCell }
      ];
      currentRow++;
    });
  }
  
  // Create worksheet
  const worksheet = XLSX.utils.aoa_to_sheet(data);
  
  // Set column widths
  worksheet['!cols'] = [
    { wch: 12 },  // Date
    { wch: 18 },  // Type
    { wch: 40 },  // Description
    { wch: 25 },  // Bank Account
    { wch: 15 },  // Debit
    { wch: 15 },  // Credit
    { wch: 15 }   // Balance
  ];
  
  // Merge title cell
  worksheet['!merges'] = [
    { s: { r: 0, c: 0 }, e: { r: 0, c: 6 } }
  ];
  
  // Add worksheet to workbook
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Vendor Ledger');
  
  // Generate file name
  const fileName = `Vendor_Ledger_${vendorName.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.xlsx`;
  
  // Write and download
  const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
  const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  saveAs(blob, fileName);
};

export default exportDailySalesToExcel;

export const exportCustomerPaymentLedgerToExcel = (paymentsData, customerName) => {
  const workbook = XLSX.utils.book_new();
  
  // Define styles
  const styles = {
    header: {
      fill: { fgColor: { rgb: "4472C4" } },
      font: { color: { rgb: "FFFFFF" }, bold: true, sz: 12 },
      alignment: { horizontal: "center", vertical: "center" },
      border: {
        top: { style: "thin", color: { rgb: "000000" } },
        bottom: { style: "thin", color: { rgb: "000000" } },
        left: { style: "thin", color: { rgb: "000000" } },
        right: { style: "thin", color: { rgb: "000000" } }
      }
    },
    summaryLabel: {
      font: { bold: true, sz: 11 },
      alignment: { horizontal: "left" }
    },
    summaryValue: {
      font: { sz: 11 },
      alignment: { horizontal: "right" },
      numFmt: '₹#,##0.00'
    },
    dataCell: {
      alignment: { horizontal: "left", vertical: "center" },
      border: {
        top: { style: "thin", color: { rgb: "CCCCCC" } },
        bottom: { style: "thin", color: { rgb: "CCCCCC" } },
        left: { style: "thin", color: { rgb: "CCCCCC" } },
        right: { style: "thin", color: { rgb: "CCCCCC" } }
      }
    },
    amountCell: {
      alignment: { horizontal: "right", vertical: "center" },
      font: { color: { rgb: "00B050" } },
      numFmt: '₹#,##0.00',
      border: {
        top: { style: "thin", color: { rgb: "CCCCCC" } },
        bottom: { style: "thin", color: { rgb: "CCCCCC" } },
        left: { style: "thin", color: { rgb: "CCCCCC" } },
        right: { style: "thin", color: { rgb: "CCCCCC" } }
      }
    },
    sourceCell: {
      alignment: { horizontal: "center", vertical: "center" },
      border: {
        top: { style: "thin", color: { rgb: "CCCCCC" } },
        bottom: { style: "thin", color: { rgb: "CCCCCC" } },
        left: { style: "thin", color: { rgb: "CCCCCC" } },
        right: { style: "thin", color: { rgb: "CCCCCC" } }
      }
    }
  };
  
  const data = [];
  let currentRow = 0;
  
  // Title
  data[currentRow] = [
    { v: `Payment Ledger - ${customerName}`, s: { font: { bold: true, sz: 16 }, alignment: { horizontal: "center" } } }
  ];
  currentRow += 2;
  
  // Summary Section
  const totalPayments = parseFloat(paymentsData.reduce((sum, p) => sum + (p.amount || 0), 0).toFixed(2));
  const directPayments = parseFloat(paymentsData.filter(p => p.source === 'customer').reduce((sum, p) => sum + (p.amount || 0), 0).toFixed(2));
  const salePayments = parseFloat(paymentsData.filter(p => p.source !== 'customer').reduce((sum, p) => sum + (p.amount || 0), 0).toFixed(2));
  
  data[currentRow] = [
    { v: 'Total Payments:', s: styles.summaryLabel },
    { v: totalPayments, s: styles.summaryValue }
  ];
  currentRow++;
  
  data[currentRow] = [
    { v: '  - Direct Payments:', s: styles.summaryLabel },
    { v: directPayments, s: styles.summaryValue }
  ];
  currentRow++;
  
  data[currentRow] = [
    { v: '  - Sale Payments:', s: styles.summaryLabel },
    { v: salePayments, s: styles.summaryValue }
  ];
  currentRow += 2;
  
  // Payment Table Header
  data[currentRow] = [
    { v: 'Date', s: styles.header },
    { v: 'Amount', s: styles.header },
    { v: 'Method', s: styles.header },
    { v: 'Reference', s: styles.header },
    { v: 'Remarks', s: styles.header },
    { v: 'Source', s: styles.header },
    { v: 'Sale ID', s: styles.header }
  ];
  currentRow++;
  
  // Payment Entries
  if (paymentsData && paymentsData.length > 0) {
    paymentsData.forEach(payment => {
      const sourceLabel = payment.source === 'customer' 
        ? 'Direct Payment' 
        : payment.source === 'retail-sale' 
        ? 'Retail Sale Payment' 
        : 'Wholesale Sale Payment';
      
      data[currentRow] = [
        { v: formatDate(payment.date), s: styles.dataCell },
        { v: parseFloat((payment.amount || 0).toFixed(2)), s: styles.amountCell },
        { v: payment.method || '', s: styles.dataCell },
        { v: payment.reference || '', s: styles.dataCell },
        { v: payment.remarks || '', s: styles.dataCell },
        { v: sourceLabel, s: styles.sourceCell },
        { v: payment.saleId || '', s: styles.dataCell }
      ];
      currentRow++;
    });
  }
  
  // Create worksheet
  const worksheet = XLSX.utils.aoa_to_sheet(data);
  
  // Set column widths
  worksheet['!cols'] = [
    { wch: 12 },  // Date
    { wch: 15 },  // Amount
    { wch: 15 },  // Method
    { wch: 20 },  // Reference
    { wch: 30 },  // Remarks
    { wch: 22 },  // Source
    { wch: 12 }   // Sale ID
  ];
  
  // Merge title cell
  worksheet['!merges'] = [
    { s: { r: 0, c: 0 }, e: { r: 0, c: 6 } }
  ];
  
  // Add worksheet to workbook
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Payment Ledger');
  
  // Generate file name
  const fileName = `Customer_Payment_Ledger_${customerName.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.xlsx`;
  
  // Write and download
  const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
  const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  saveAs(blob, fileName);
};

export const exportSalePaymentLedgerToExcel = (paymentsData, saleInfo, saleType = 'wholesale') => {
  const workbook = XLSX.utils.book_new();
  
  // Define styles
  const styles = {
    header: {
      fill: { fgColor: { rgb: "4472C4" } },
      font: { color: { rgb: "FFFFFF" }, bold: true, sz: 12 },
      alignment: { horizontal: "center", vertical: "center" },
      border: {
        top: { style: "thin", color: { rgb: "000000" } },
        bottom: { style: "thin", color: { rgb: "000000" } },
        left: { style: "thin", color: { rgb: "000000" } },
        right: { style: "thin", color: { rgb: "000000" } }
      }
    },
    summaryLabel: {
      font: { bold: true, sz: 11 },
      alignment: { horizontal: "left" }
    },
    summaryValue: {
      font: { sz: 11 },
      alignment: { horizontal: "right" },
      numFmt: '₹#,##0.00'
    },
    dataCell: {
      alignment: { horizontal: "left", vertical: "center" },
      border: {
        top: { style: "thin", color: { rgb: "CCCCCC" } },
        bottom: { style: "thin", color: { rgb: "CCCCCC" } },
        left: { style: "thin", color: { rgb: "CCCCCC" } },
        right: { style: "thin", color: { rgb: "CCCCCC" } }
      }
    },
    amountCell: {
      alignment: { horizontal: "right", vertical: "center" },
      font: { color: { rgb: "00B050" } },
      numFmt: '₹#,##0.00',
      border: {
        top: { style: "thin", color: { rgb: "CCCCCC" } },
        bottom: { style: "thin", color: { rgb: "CCCCCC" } },
        left: { style: "thin", color: { rgb: "CCCCCC" } },
        right: { style: "thin", color: { rgb: "CCCCCC" } }
      }
    },
    modeCell: {
      alignment: { horizontal: "center", vertical: "center" },
      border: {
        top: { style: "thin", color: { rgb: "CCCCCC" } },
        bottom: { style: "thin", color: { rgb: "CCCCCC" } },
        left: { style: "thin", color: { rgb: "CCCCCC" } },
        right: { style: "thin", color: { rgb: "CCCCCC" } }
      }
    }
  };
  
  const data = [];
  let currentRow = 0;
  
  // Title
  const saleTypeLabel = saleType === 'retail' ? 'Retail' : 'Wholesale';
  data[currentRow] = [
    { v: `${saleTypeLabel} Sale Payment Ledger - Sale #${saleInfo.saleId}`, s: { font: { bold: true, sz: 16 }, alignment: { horizontal: "center" } } }
  ];
  currentRow += 2;
  
  // Sale Information
  data[currentRow] = [
    { v: 'Sale Information:', s: { font: { bold: true, sz: 12 } } }
  ];
  currentRow++;
  
  data[currentRow] = [
    { v: 'Customer:', s: styles.summaryLabel },
    { v: saleInfo.customerName || 'N/A', s: styles.dataCell }
  ];
  currentRow++;
  
  data[currentRow] = [
    { v: 'Sale Date:', s: styles.summaryLabel },
    { v: formatDate(saleInfo.saleDate), s: styles.dataCell }
  ];
  currentRow++;
  
  data[currentRow] = [
    { v: 'Total Amount:', s: styles.summaryLabel },
    { v: parseFloat((saleInfo.totalAmount || 0).toFixed(2)), s: styles.summaryValue }
  ];
  currentRow++;
  
  data[currentRow] = [
    { v: 'Total Paid:', s: styles.summaryLabel },
    { v: parseFloat((saleInfo.paidAmount || 0).toFixed(2)), s: styles.summaryValue }
  ];
  currentRow++;
  
  data[currentRow] = [
    { v: 'Balance Due:', s: styles.summaryLabel },
    { v: parseFloat((saleInfo.balanceAmount || 0).toFixed(2)), s: styles.summaryValue }
  ];
  currentRow++;
  
  data[currentRow] = [
    { v: 'Payment Status:', s: styles.summaryLabel },
    { v: String(saleInfo.paymentStatus || 'PENDING').toUpperCase(), s: styles.dataCell }
  ];
  currentRow += 2;
  
  // Payment Summary
  const totalPayments = parseFloat(paymentsData.reduce((sum, p) => sum + (p.paymentAmount || 0), 0).toFixed(2));
  
  data[currentRow] = [
    { v: 'Total Payments:', s: styles.summaryLabel },
    { v: totalPayments, s: styles.summaryValue }
  ];
  currentRow++;
  
  data[currentRow] = [
    { v: 'Number of Payments:', s: styles.summaryLabel },
    { v: paymentsData.length, s: styles.dataCell }
  ];
  currentRow += 2;
  
  // Payment Table Header
  data[currentRow] = [
    { v: 'Date', s: styles.header },
    { v: 'Amount', s: styles.header },
    { v: 'Payment Mode', s: styles.header },
    { v: 'Reference Number', s: styles.header },
    { v: 'Remarks', s: styles.header }
  ];
  currentRow++;
  
  // Payment Entries
  if (paymentsData && paymentsData.length > 0) {
    paymentsData.forEach(payment => {
      data[currentRow] = [
        { v: formatDate(payment.paymentDate), s: styles.dataCell },
        { v: parseFloat((payment.paymentAmount || 0).toFixed(2)), s: styles.amountCell },
        { v: payment.paymentMode || '', s: styles.modeCell },
        { v: payment.referenceNumber || '', s: styles.dataCell },
        { v: payment.remarks || '', s: styles.dataCell }
      ];
      currentRow++;
    });
  }
  
  // Create worksheet
  const worksheet = XLSX.utils.aoa_to_sheet(data);
  
  // Set column widths
  worksheet['!cols'] = [
    { wch: 20 },  // Date / Label
    { wch: 15 },  // Amount / Value
    { wch: 15 },  // Payment Mode
    { wch: 20 },  // Reference
    { wch: 35 }   // Remarks
  ];
  
  // Merge title cell
  worksheet['!merges'] = [
    { s: { r: 0, c: 0 }, e: { r: 0, c: 4 } }
  ];
  
  // Add worksheet to workbook
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Payment Ledger');
  
  // Generate file name
  const fileName = `${saleTypeLabel}_Sale_Payment_Ledger_${saleInfo.saleId}_${new Date().toISOString().split('T')[0]}.xlsx`;
  
  // Write and download
  const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
  const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  saveAs(blob, fileName);
};

export const exportCustomerLedgerToExcel = (ledgerData, customerName) => {
  const workbook = XLSX.utils.book_new();
  
  // Define styles
  const styles = {
    header: {
      fill: { fgColor: { rgb: "4472C4" } },
      font: { color: { rgb: "FFFFFF" }, bold: true, sz: 12 },
      alignment: { horizontal: "center", vertical: "center" },
      border: {
        top: { style: "thin", color: { rgb: "000000" } },
        bottom: { style: "thin", color: { rgb: "000000" } },
        left: { style: "thin", color: { rgb: "000000" } },
        right: { style: "thin", color: { rgb: "000000" } }
      }
    },
    summaryLabel: {
      font: { bold: true, sz: 11 },
      alignment: { horizontal: "left" }
    },
    summaryValue: {
      font: { sz: 11 },
      alignment: { horizontal: "right" },
      numFmt: '₹#,##0.00'
    },
    dataCell: {
      alignment: { horizontal: "left", vertical: "center" },
      border: {
        top: { style: "thin", color: { rgb: "CCCCCC" } },
        bottom: { style: "thin", color: { rgb: "CCCCCC" } },
        left: { style: "thin", color: { rgb: "CCCCCC" } },
        right: { style: "thin", color: { rgb: "CCCCCC" } }
      }
    },
    debitCell: {
      alignment: { horizontal: "right", vertical: "center" },
      font: { color: { rgb: "C00000" } },
      numFmt: '₹#,##0.00',
      border: {
        top: { style: "thin", color: { rgb: "CCCCCC" } },
        bottom: { style: "thin", color: { rgb: "CCCCCC" } },
        left: { style: "thin", color: { rgb: "CCCCCC" } },
        right: { style: "thin", color: { rgb: "CCCCCC" } }
      }
    },
    creditCell: {
      alignment: { horizontal: "right", vertical: "center" },
      font: { color: { rgb: "00B050" } },
      numFmt: '₹#,##0.00',
      border: {
        top: { style: "thin", color: { rgb: "CCCCCC" } },
        bottom: { style: "thin", color: { rgb: "CCCCCC" } },
        left: { style: "thin", color: { rgb: "CCCCCC" } },
        right: { style: "thin", color: { rgb: "CCCCCC" } }
      }
    },
    balanceCell: {
      alignment: { horizontal: "right", vertical: "center" },
      font: { bold: true, color: { rgb: "FF6600" } },
      numFmt: '₹#,##0.00',
      border: {
        top: { style: "thin", color: { rgb: "CCCCCC" } },
        bottom: { style: "thin", color: { rgb: "CCCCCC" } },
        left: { style: "thin", color: { rgb: "CCCCCC" } },
        right: { style: "thin", color: { rgb: "CCCCCC" } }
      }
    }
  };
  
  const data = [];
  let currentRow = 0;
  
  // Title
  data[currentRow] = [
    { v: `Customer Ledger - ${customerName}`, s: { font: { bold: true, sz: 16 }, alignment: { horizontal: "center" } } }
  ];
  currentRow += 2;
  
  // Summary Section
  data[currentRow] = [
    { v: 'Opening Balance:', s: styles.summaryLabel },
    { v: parseFloat((ledgerData.openingBalance || 0).toFixed(2)), s: styles.summaryValue }
  ];
  currentRow++;
  
  data[currentRow] = [
    { v: 'Total Sales:', s: styles.summaryLabel },
    { v: parseFloat((ledgerData.totalSales || 0).toFixed(2)), s: styles.summaryValue }
  ];
  currentRow++;
  
  data[currentRow] = [
    { v: 'Total Payments:', s: styles.summaryLabel },
    { v: parseFloat((ledgerData.totalPayments || 0).toFixed(2)), s: styles.summaryValue }
  ];
  currentRow++;
  
  data[currentRow] = [
    { v: '  - Direct Payments:', s: styles.summaryLabel },
    { v: parseFloat((ledgerData.totalCustomerPayments || 0).toFixed(2)), s: styles.summaryValue }
  ];
  currentRow++;
  
  data[currentRow] = [
    { v: '  - Sale Payments:', s: styles.summaryLabel },
    { v: parseFloat((ledgerData.totalSalePayments || 0).toFixed(2)), s: styles.summaryValue }
  ];
  currentRow++;
  
  data[currentRow] = [
    { v: 'Closing Balance:', s: { ...styles.summaryLabel, font: { bold: true, sz: 12, color: { rgb: "FF6600" } } } },
    { v: parseFloat((ledgerData.closingBalance || 0).toFixed(2)), s: { ...styles.summaryValue, font: { bold: true, sz: 12, color: { rgb: "FF6600" } } } }
  ];
  currentRow += 2;
  
  // Ledger Table Header
  data[currentRow] = [
    { v: 'Date', s: styles.header },
    { v: 'Type', s: styles.header },
    { v: 'Description', s: styles.header },
    { v: 'Bank Account', s: styles.header },
    { v: 'Debit (₹)', s: styles.header },
    { v: 'Credit (₹)', s: styles.header },
    { v: 'Balance (₹)', s: styles.header }
  ];
  currentRow++;
  
  // Helper to get bank account name
  const getCustomerBankAccountName = (entry) => {
    if (entry.type !== 'CUSTOMER_PAYMENT' && entry.type !== 'SALE_PAYMENT') {
      return '-';
    }
    if (entry.bankAccount) {
      return `${entry.bankAccount.accountName} (${entry.bankAccount.bankName})`;
    }
    return '-';
  };
  
  // Ledger Entries
  if (ledgerData.entries && ledgerData.entries.length > 0) {
    ledgerData.entries.forEach(entry => {
      const typeLabel = {
        'OPENING_BALANCE': 'Opening Balance',
        'SALE': 'Sale',
        'CUSTOMER_PAYMENT': 'Direct Payment',
        'SALE_PAYMENT': 'Sale Payment'
      }[entry.type] || entry.type;
      
      data[currentRow] = [
        { v: formatDate(entry.date), s: styles.dataCell },
        { v: typeLabel, s: styles.dataCell },
        { v: entry.description || '', s: styles.dataCell },
        { v: getCustomerBankAccountName(entry), s: styles.dataCell },
        { v: parseFloat((entry.debit || 0).toFixed(2)), s: styles.debitCell },
        { v: parseFloat((entry.credit || 0).toFixed(2)), s: styles.creditCell },
        { v: parseFloat((entry.balance || 0).toFixed(2)), s: styles.balanceCell }
      ];
      currentRow++;
    });
  }
  
  // Create worksheet
  const worksheet = XLSX.utils.aoa_to_sheet(data);
  
  // Set column widths
  worksheet['!cols'] = [
    { wch: 12 },  // Date
    { wch: 18 },  // Type
    { wch: 40 },  // Description
    { wch: 25 },  // Bank Account
    { wch: 15 },  // Debit
    { wch: 15 },  // Credit
    { wch: 15 }   // Balance
  ];
  
  // Merge title cell
  worksheet['!merges'] = [
    { s: { r: 0, c: 0 }, e: { r: 0, c: 6 } }
  ];
  
  // Add worksheet to workbook
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Customer Ledger');
  
  // Generate file name
  const fileName = `Customer_Ledger_${customerName.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.xlsx`;
  
  // Write and download
  const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
  const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  saveAs(blob, fileName);
};
