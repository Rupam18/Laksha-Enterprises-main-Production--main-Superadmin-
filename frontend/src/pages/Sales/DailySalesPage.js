import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Button, Input, LoadingSpinner } from '../../components/common';
import { FormGroup, SearchableSelect, DatePicker } from '../../components/forms';
import purchaseApi from '../../services/api/purchaseApi';
import vendorApi from '../../services/api/vendorApi';
import vehicleApi from '../../services/api/vehicleApi';
import retailSalesApi from '../../services/api/retailSalesApi';
import useCustomer from '../../hooks/useCustomer';
import { exportDailySalesToExcel } from '../../utils/excelExport';
import PurchaseSelector from '../../components/features/sales/PurchaseSelector';
import PurchaseDisplayTable from '../../components/features/sales/PurchaseDisplayTable';

const DailySalesPage = () => {
  const navigate = useNavigate();
  const { customers, loadCustomers } = useCustomer();
  
  // Main form state
  const [selectedPurchase, setSelectedPurchase] = useState(null);
  const [salesDate, setSalesDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedVehicle, setSelectedVehicle] = useState('');
  const [showPurchaseForm, setShowPurchaseForm] = useState(false);
  
  // Data loading states
  const [purchases, setPurchases] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(false);
  
  // Sales entries
  const [salesEntries, setSalesEntries] = useState([]);
  const [currentEntry, setCurrentEntry] = useState({
    customerId: '',
    quantity: '',
    totalWeight: '',
    paperRate: '',
    minusRate: '',
    lifRate: '',
    useSpecialCalculation: false, // Checkbox for 0.35% weight deduction
    // Auto-calculated fields
    actualRate: '',
    amount: '',
    lifAmount: '',
    difference: '',
    notes: ''
  });
  
  // UI states
  const [submitting, setSubmitting] = useState(false);
  const [viewMode, setViewMode] = useState('create'); // 'create' or 'view'
  
  // View mode states
  const [viewDate, setViewDate] = useState(new Date().toISOString().split('T')[0]);
  const [dailySalesData, setDailySalesData] = useState([]);
  const [loadingDailySales, setLoadingDailySales] = useState(false);
  const [dailySalesGrouped, setDailySalesGrouped] = useState({});

  // Load initial data
  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    // Ensure customers are loaded
    loadCustomers();
  }, [loadCustomers]);

  // Auto-load daily sales when switching to view mode or when view date changes
  useEffect(() => {
    if (viewMode === 'view' && viewDate) {
      console.log('Auto-loading daily sales for date:', viewDate);
      loadDailySalesData(viewDate);
    }
  }, [viewMode, viewDate]);

  const loadInitialData = async () => {
    setLoading(true);
    try {
      const [purchasesResp, vendorsResp, vehiclesResp] = await Promise.all([
        purchaseApi.listPaginated({ size: 100, sortBy: 'purchaseDate', sortDirection: 'desc' }),
        vendorApi.getAll(),
        vehicleApi.getAll()
      ]);
      
      setPurchases(purchasesResp.data?.content || purchasesResp.data || []);
      setVendors(vendorsResp.data || []);
      setVehicles(vehiclesResp.data || []);
      
      // Load customers using the hook
      loadCustomers();
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Load daily sales data for a specific date
  const loadDailySalesData = async (date) => {
    setLoadingDailySales(true);
    try {
      // Format date properly to avoid timezone issues
      const formattedDate = date; // Keep as YYYY-MM-DD format
      console.log('Loading sales for date:', formattedDate);
      
      // Try to get sales by date first, fallback to getting all sales
      let salesResp;
      let allSales = [];
      
      try {
        // Use formatted date without timezone conversion
        salesResp = await retailSalesApi.getRetailSalesByDate(formattedDate);
        allSales = salesResp.data || [];
        console.log('Got sales by date API:', allSales.length);
      } catch (error) {
        console.log('Date API failed, falling back to getAll:', error);
        salesResp = await retailSalesApi.getAll();
        allSales = salesResp.data || [];
      }
      
      console.log(`Loading daily sales for ${date}: found ${allSales.length} total sales`);
      
      // If we got data from the date-specific API, use it directly, otherwise filter
      let selectedDateSales = [];
      
      if (salesResp && salesResp.data && allSales.length > 0) {
        // Check if this looks like pre-filtered data (all dates match)
        const firstSaleDate = allSales[0]?.saleDate;
        if (firstSaleDate) {
          try {
            let firstParsedDate;
            if (Array.isArray(firstSaleDate) && firstSaleDate.length >= 3) {
              const [year, month, day] = firstSaleDate;
              firstParsedDate = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            } else {
              firstParsedDate = new Date(firstSaleDate).toISOString().split('T')[0];
            }
            
            console.log('First sale date analysis:', { original: firstSaleDate, parsed: firstParsedDate, target: date });
            
            if (firstParsedDate === date) {
              // Looks like pre-filtered data, use as-is
              selectedDateSales = allSales;
              console.log('Using pre-filtered data:', selectedDateSales.length);
            }
          } catch (e) {
            console.log('Error checking pre-filtered data:', e);
            // Fall through to manual filtering
          }
        }
      }
      
      // If we don't have pre-filtered data, filter manually
      if (selectedDateSales.length === 0) {
        selectedDateSales = allSales.filter(sale => {
          if (!sale.saleDate) return false;
          
          // Use the enhanced date matching function
          const matches = matchesDate(sale.saleDate, date);
          if (matches) {
            console.log('Found matching sale:', { id: sale.id, saleDate: sale.saleDate, targetDate: date });
          }
          return matches;
        });
      }
      
      console.log(`Found ${selectedDateSales.length} sales entries for ${date}`);
      
      // If still no sales found but we have data, log for debugging but don't show all
      if (selectedDateSales.length === 0 && allSales.length > 0) {
        console.log('No date filtering worked for date:', date);
        console.log('All sales sample:', allSales.slice(0, 3).map(s => ({ 
          id: s.id, 
          saleDate: s.saleDate, 
          parsedDate: parseDate(s.saleDate),
          targetDate: date 
        })));
        console.log('Available dates in data:', [...new Set(allSales.map(s => {
          try {
            return parseDate(s.saleDate)?.toISOString().split('T')[0];
          } catch (e) {
            return 'invalid';
          }
        }))]);
      }
      
      // If no sales found, try fallback with isSameDate
      if (selectedDateSales.length === 0) {
        console.log('No matches found with enhanced matching, trying fallback...');
        selectedDateSales = allSales.filter(sale => {
          if (!sale.saleDate) return false;
          const matches = isSameDate(sale.saleDate, date);
          if (matches) {
            console.log('Found by fallback matching:', { id: sale.id, saleDate: sale.saleDate, targetDate: date });
          }
          return matches;
        });
      }
      
      // If still no data found, try a more aggressive approach - show all sales and let user debug
      if (selectedDateSales.length === 0 && allSales.length > 0) {
        console.log('Still no matches found. Showing debug information...');
        console.log('Target date:', date);
        console.log('All available sales dates:', allSales.map(s => ({
          id: s.id,
          originalDate: s.saleDate,
          parsedDate: parseDate(s.saleDate)?.toISOString().split('T')[0],
          customerName: s.customerName || 'Unknown'
        })));
      }
      
      // Group sales by purchase (based on notes or other identifier)
      const grouped = {};
      const salesWithPurchaseInfo = [];
      
      for (const sale of selectedDateSales) {
        // Try to extract purchase ID from notes
        const purchaseIdMatch = sale.notes?.match(/purchase #(\d+)/i);
        const purchaseId = purchaseIdMatch ? purchaseIdMatch[1] : null;
        
        // Find purchase details if available
        let purchaseInfo = null;
        if (purchaseId) {
          purchaseInfo = purchases.find(p => String(p.id) === String(purchaseId));
        }
        
        // Find customer info
        const customer = customers.find(c => String(c.id) === String(sale.customerId));
        console.log('Looking for customer ID:', sale.customerId, 'Found:', customer?.name);
        
        // Find vehicle info if mentioned in notes
        const vehicleMatch = sale.notes?.match(/Vehicle: ([^,]+)/i);
        const vehicleNumber = vehicleMatch ? vehicleMatch[1] : null;
        const vehicleInfo = vehicleNumber ? vehicles.find(v => v.vehicleNumber === vehicleNumber) : null;
        
        const enrichedSale = {
          ...sale,
          customerName: customer?.name || `Customer ID: ${sale.customerId}`,
          purchaseInfo,
          vehicleInfo,
          vehicleNumber
        };
        
        salesWithPurchaseInfo.push(enrichedSale);
        
        // Group by purchase ID
        const groupKey = purchaseId || 'no-purchase';
        if (!grouped[groupKey]) {
          grouped[groupKey] = {
            purchaseId,
            purchaseInfo,
            vehicleInfo,
            vehicleNumber,
            sales: []
          };
        }
        grouped[groupKey].sales.push(enrichedSale);
      }
      
      console.log(`Processed ${salesWithPurchaseInfo.length} sales entries into ${Object.keys(grouped).length} purchase groups`);
      
      setDailySalesData(salesWithPurchaseInfo);
      setDailySalesGrouped(grouped);
      
    } catch (error) {
      console.error('Error loading daily sales data:', error);
    } finally {
      setLoadingDailySales(false);
    }
  };

  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
    }).format(amount || 0);
  };

  // Format date
  const formatDate = (dateValue) => {
    if (!dateValue) return '-';
    const date = parseDate(dateValue);
    if (!date || isNaN(date.getTime())) return '-';
    return date.toLocaleDateString('en-IN');
  };

  // Utility function to parse date from various formats (including array format from backend)
  const parseDate = (dateValue) => {
    if (!dateValue) return null;
    
    try {
      // Handle array format from backend: [2025,10,11,0,0]
      if (Array.isArray(dateValue) && dateValue.length >= 3) {
        const [year, month, day] = dateValue;
        // Create date in local timezone to avoid timezone conversion issues
        return new Date(year, month - 1, day); // month is 0-indexed in JS Date
      }
      
      // Handle string format
      if (typeof dateValue === 'string') {
        // If it's just a date string (YYYY-MM-DD), create local date
        if (/^\d{4}-\d{2}-\d{2}$/.test(dateValue)) {
          const [year, month, day] = dateValue.split('-').map(Number);
          return new Date(year, month - 1, day);
        }
        // Otherwise parse normally
        return new Date(dateValue);
      }
      
      // Handle Date object
      if (dateValue instanceof Date) {
        return dateValue;
      }
      
      // Try to parse as Date
      return new Date(dateValue);
    } catch (error) {
      console.error('Error parsing date:', dateValue, error);
      return null;
    }
  };

  // Utility function for better date comparison
  const isSameDate = (date1, date2) => {
    if (!date1 || !date2) return false;
    
    try {
      // Parse both dates using the new parseDate function
      const d1 = parseDate(date1);
      const d2 = parseDate(date2);
      
      if (!d1 || !d2 || isNaN(d1.getTime()) || isNaN(d2.getTime())) return false;
      
      // Compare year, month, and day
      return d1.getFullYear() === d2.getFullYear() &&
             d1.getMonth() === d2.getMonth() &&
             d1.getDate() === d2.getDate();
    } catch (error) {
      console.error('Error comparing dates:', date1, date2, error);
      return false;
    }
  };

  // Enhanced date matching function for better data visibility
  const matchesDate = (saleDate, targetDate) => {
    if (!saleDate || !targetDate) {
      console.log('matchesDate: Missing date data:', { saleDate, targetDate });
      return false;
    }
    
    try {
      // Handle array format from backend: [2025,10,11,0,0]
      if (Array.isArray(saleDate) && saleDate.length >= 3) {
        const [year, month, day] = saleDate;
        const targetDateParts = targetDate.split('-').map(Number); // [2025, 10, 11]
        const matches = year === targetDateParts[0] && month === targetDateParts[1] && day === targetDateParts[2];
        console.log('Array date comparison:', { 
          saleDate, 
          targetDate, 
          year, 
          month, 
          day, 
          targetDateParts, 
          matches 
        });
        return matches;
      }
      
      // Handle string format
      if (typeof saleDate === 'string') {
        // Direct string inclusion check for formats like "2025-10-11T00:00:00"
        if (saleDate.includes(targetDate)) {
          console.log('String inclusion match:', { saleDate, targetDate });
          return true;
        }
        
        // Parse and compare date components to avoid timezone issues
        try {
          const saleDateObj = new Date(saleDate);
          const targetDateParts = targetDate.split('-').map(Number);
          
          if (!isNaN(saleDateObj.getTime())) {
            const matches = saleDateObj.getFullYear() === targetDateParts[0] &&
                           (saleDateObj.getMonth() + 1) === targetDateParts[1] && // getMonth() is 0-indexed
                           saleDateObj.getDate() === targetDateParts[2];
            console.log('Date component comparison:', { 
              saleDate, 
              targetDate, 
              parsed: saleDateObj,
              year: saleDateObj.getFullYear(),
              month: saleDateObj.getMonth() + 1,
              day: saleDateObj.getDate(),
              targetDateParts,
              matches 
            });
            return matches;
          }
        } catch (e) {
          console.error('Error parsing string date:', saleDate, e);
        }
      }
      
      // Fallback to isSameDate
      const fallbackResult = isSameDate(saleDate, targetDate);
      console.log('Fallback isSameDate result:', { saleDate, targetDate, result: fallbackResult });
      return fallbackResult;
    } catch (error) {
      console.error('Error in matchesDate:', error);
      return false;
    }
  };

  // Handle purchase selection
  const handlePurchaseSelect = (purchase) => {
    setSelectedPurchase(purchase);
    
    // Auto-fill vehicle if available in purchase
    if (purchase?.vehicleId) {
      setSelectedVehicle(purchase.vehicleId);
    } else if (purchase?.vehicleNumber) {
      // Try to find vehicle by number
      const vehicle = vehicles.find(v => v.vehicleNumber === purchase.vehicleNumber);
      if (vehicle) {
        setSelectedVehicle(vehicle.id);
      }
    }
  };

  const handlePurchaseCreate = (newPurchase) => {
    setSelectedPurchase(newPurchase);
    // Reload purchases to include the new one
    loadInitialData();
  };

  const handlePurchaseUpdate = (updatedPurchase) => {
    setSelectedPurchase(updatedPurchase);
    // Reload purchases to get updated data
    loadInitialData();
  };

  // Handle view date change
  const handleViewDateChange = (date) => {
    console.log('Date picker changed to:', date);
    // DatePicker now returns YYYY-MM-DD format directly, no conversion needed
    setViewDate(date);
    if (date) {
      loadDailySalesData(date);
    }
  };

  // Helper function to parse minus rate with + functionality
  const parseMinusRate = (minusRateStr) => {
    if (!minusRateStr) return { value: 0, isAddition: false };
    
    const str = String(minusRateStr).trim();
    if (str.endsWith('+')) {
      // Remove the + and parse the number
      const value = parseFloat(str.slice(0, -1)) || 0;
      return { value, isAddition: true };
    } else {
      // Normal minus rate (subtract from paper rate)
      const value = parseFloat(str) || 0;
      return { value, isAddition: false };
    }
  };

  // Calculate retail sales fields when inputs change
  useEffect(() => {
    const paperRate = parseFloat(currentEntry.paperRate) || 0;
    const minusRateParsed = parseMinusRate(currentEntry.minusRate);
    const lifRate = parseFloat(currentEntry.lifRate) || 0;
    const totalWeight = parseFloat(currentEntry.totalWeight) || 0;
    
    let amount, lifAmount, actualRate;
    
    // Calculate actual rate (same for both modes)
    actualRate = minusRateParsed.isAddition 
      ? paperRate + minusRateParsed.value  // Add if ends with +
      : paperRate - minusRateParsed.value; // Subtract normally
    
    if (currentEntry.useSpecialCalculation) {
      // Special calculation: deduct 35% from weight for amount calculation
      const newWeight = totalWeight - (totalWeight * 0.35); // 35% = 0.35
      amount = newWeight * actualRate; // Use reduced weight with actual rate
      lifAmount = totalWeight * lifRate; // Use original weight for LIF
    } else {
      // Normal calculation
      amount = actualRate * totalWeight;
      lifAmount = lifRate * totalWeight;
    }
    
    const difference = amount - lifAmount;
    
    setCurrentEntry(prev => ({
      ...prev,
      actualRate: actualRate.toFixed(2),
      amount: amount.toFixed(2),
      lifAmount: lifAmount.toFixed(2),
      difference: difference.toFixed(2)
    }));
  }, [currentEntry.paperRate, currentEntry.minusRate, currentEntry.lifRate, currentEntry.totalWeight, currentEntry.useSpecialCalculation]);

  // Add sales entry
  const addSalesEntry = () => {
    if (!currentEntry.customerId || !currentEntry.quantity || !currentEntry.totalWeight || !currentEntry.paperRate) {
      alert('Please fill in customer, quantity, total weight, and paper rate');
      return;
    }

    const customer = customers
      .filter(c => String(c?.buyerType) === 'RETAILER')
      .find(c => String(c.id) === String(currentEntry.customerId));
    const entry = {
      ...currentEntry,
      id: Date.now(), // Temporary ID for UI
      customerName: customer?.name || 'Unknown Customer',
      quantity: parseFloat(currentEntry.quantity),
      totalWeight: parseFloat(currentEntry.totalWeight),
      paperRate: parseFloat(currentEntry.paperRate),
      minusRate: currentEntry.minusRate, // Keep as string to preserve + sign
      lifRate: parseFloat(currentEntry.lifRate) || 0,
      useSpecialCalculation: currentEntry.useSpecialCalculation, // Include checkbox state
      actualRate: parseFloat(currentEntry.actualRate) || 0,
      amount: parseFloat(currentEntry.amount) || 0,
      lifAmount: parseFloat(currentEntry.lifAmount) || 0,
      difference: parseFloat(currentEntry.difference) || 0
    };

    setSalesEntries(prev => [...prev, entry]);
    
    // Reset current entry but keep rates for convenience
    setCurrentEntry({
      customerId: '',
      quantity: '',
      totalWeight: '',
      paperRate: currentEntry.paperRate, // Keep the same rates for next entry
      minusRate: currentEntry.minusRate,
      lifRate: currentEntry.lifRate,
      useSpecialCalculation: currentEntry.useSpecialCalculation, // Keep checkbox state
      actualRate: '',
      amount: '',
      lifAmount: '',
      difference: '',
      notes: ''
    });
  };

  // Reset current entry completely (including rates)
  const resetCurrentEntry = () => {
    setCurrentEntry({
      customerId: '',
      quantity: '',
      totalWeight: '',
      paperRate: '',
      minusRate: '',
      lifRate: '',
      useSpecialCalculation: false,
      actualRate: '',
      amount: '',
      lifAmount: '',
      difference: '',
      notes: ''
    });
  };

  // Handle keyboard shortcuts and auto-focus
  useEffect(() => {
    const handleKeyPress = (e) => {
      // Only handle shortcuts when in create mode and form is visible
      if (viewMode !== 'create' || !selectedPurchase || !salesDate) return;
      
      // Ctrl/Cmd + Enter to add entry
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        if (currentEntry.customerId && currentEntry.quantity && currentEntry.totalWeight && currentEntry.paperRate) {
          addSalesEntry();
          // Auto-focus customer field after adding entry
          setTimeout(() => {
            const customerInput = document.querySelector('input[placeholder="Select..."]');
            if (customerInput) customerInput.focus();
          }, 100);
        }
      }
      
      // Ctrl/Cmd + R to reset current entry
      if ((e.ctrlKey || e.metaKey) && e.key === 'r') {
        e.preventDefault();
        resetCurrentEntry();
      }
      
      // Ctrl/Cmd + Q to quick fill with suggested rate
      if ((e.ctrlKey || e.metaKey) && e.key === 'q') {
        e.preventDefault();
        const suggestedRate = getSuggestedPaperRate();
        if (suggestedRate) {
          setCurrentEntry(prev => ({ 
            ...prev, 
            paperRate: suggestedRate.toString(), 
            minusRate: '0', 
            lifRate: '0' 
          }));
        }
      }
    };

    document.addEventListener('keydown', handleKeyPress);
    return () => document.removeEventListener('keydown', handleKeyPress);
  }, [currentEntry, viewMode, selectedPurchase, salesDate]);

  // Auto-focus customer field when form becomes available
  useEffect(() => {
    if (viewMode === 'create' && selectedPurchase && salesDate) {
      setTimeout(() => {
        const customerInput = document.querySelector('input[placeholder="Select..."]');
        if (customerInput) customerInput.focus();
      }, 200);
    }
  }, [viewMode, selectedPurchase, salesDate]);

  // Remove sales entry
  const removeSalesEntry = (entryId) => {
    setSalesEntries(prev => prev.filter(entry => entry.id !== entryId));
  };

  // Process batch entry from CSV/text input
  const processBatchEntry = (batchText) => {
    const lines = batchText.trim().split('\n').filter(line => line.trim());
    let successCount = 0;
    let errorCount = 0;
    const errors = [];
    const newEntries = [];

    lines.forEach((line, index) => {
      try {
        const parts = line.split(',').map(part => part.trim());
        if (parts.length < 4) {
          errors.push(`Line ${index + 1}: Not enough data (need at least Customer,Qty,Weight,PaperRate)`);
          errorCount++;
          return;
        }

        const [customerName, qty, weight, paperRate, minusRate = '0', lifRate = '0'] = parts;
        
        // Find customer by name (more flexible matching)
        const customer = customers
          .filter(c => String(c?.buyerType) === 'RETAILER')
          .find(c => 
            c.name.toLowerCase().includes(customerName.toLowerCase()) ||
            customerName.toLowerCase().includes(c.name.toLowerCase())
          );
        
        if (!customer) {
          errors.push(`Line ${index + 1}: Customer "${customerName}" not found`);
          errorCount++;
          return;
        }

        // Validate numbers
        const quantity = parseFloat(qty);
        const totalWeight = parseFloat(weight);
        const paperRateNum = parseFloat(paperRate);
        const minusRateParsed = parseMinusRate(minusRate);
        const lifRateNum = parseFloat(lifRate) || 0;

        if (isNaN(quantity) || isNaN(totalWeight) || isNaN(paperRateNum)) {
          errors.push(`Line ${index + 1}: Invalid numbers - Qty: ${qty}, Weight: ${weight}, PaperRate: ${paperRate}`);
          errorCount++;
          return;
        }

        // Calculate values with + functionality
        const actualRate = minusRateParsed.isAddition 
          ? paperRateNum + minusRateParsed.value  // Add if ends with +
          : paperRateNum - minusRateParsed.value; // Subtract normally
        
        const amount = totalWeight * actualRate;
        const lifAmount = totalWeight * lifRateNum;
        const difference = amount - lifAmount;

        // Create entry
        const entry = {
          id: Date.now() + index + Math.random(), // More unique ID
          customerId: customer.id.toString(),
          customerName: customer.name,
          quantity,
          totalWeight,
          paperRate: paperRateNum,
          minusRate: minusRate, // Store original string to preserve + sign
          lifRate: lifRateNum,
          actualRate,
          amount,
          lifAmount,
          difference,
          notes: `Batch entry ${index + 1}`
        };

        newEntries.push(entry);
        successCount++;

      } catch (error) {
        errors.push(`Line ${index + 1}: ${error.message}`);
        errorCount++;
      }
    });

    // Add all entries at once to avoid race conditions
    if (newEntries.length > 0) {
      setSalesEntries(prev => [...prev, ...newEntries]);
    }

    // Clear the textarea
    document.getElementById('batchEntryText').value = '';

    // Show detailed results
    if (successCount > 0) {
      const totalAmount = newEntries.reduce((sum, entry) => sum + entry.amount, 0);
      const totalProfit = newEntries.reduce((sum, entry) => sum + entry.difference, 0);
      alert(`✅ Batch processing complete!\n\n📊 Results:\n• ${successCount} entries added successfully\n• Total Amount: ${formatCurrency(totalAmount)}\n• Total Profit: ${formatCurrency(totalProfit)}${errorCount > 0 ? `\n• ${errorCount} errors occurred (check console)` : ''}`);
    }
    
    if (errors.length > 0) {
      console.error('Batch entry errors:', errors);
      if (successCount === 0) {
        alert(`❌ Batch processing failed!\n\nErrors:\n${errors.slice(0, 5).join('\n')}${errors.length > 5 ? '\n... and more (check console)' : ''}`);
      }
    }
  };

  // Submit all sales entries
  const submitAllSales = async () => {
    if (!selectedPurchase) {
      alert('Please select a purchase first');
      return;
    }
    
    if (!salesDate) {
      alert('Please fill in sales date');
      return;
    }
    
    if (salesEntries.length === 0) {
      alert('Please add at least one sales entry');
      return;
    }

    setSubmitting(true);
    try {
      // Submit each retail sales entry
      const promises = salesEntries.map(entry => {
        const saleData = {
          customerId: entry.customerId,
          purchaseId: selectedPurchase.id, // Link to selected purchase
          saleDate: `${salesDate}T00:00:00`,
          quantity: entry.quantity,
          totalWeight: entry.totalWeight,
          paperRate: entry.paperRate,
          minusRate: entry.minusRate,
          minusRateStr: String(entry.minusRate || '0'), // Send as string for backend parsing
          lifRate: entry.lifRate,
          useSpecialCalculation: entry.useSpecialCalculation || false, // Include special calculation flag
          // Auto-calculated fields
          actualRate: entry.actualRate,
          amount: entry.amount,
          lifAmount: entry.lifAmount,
          difference: entry.difference,
          // Keep existing fields for backward compatibility
          saleAmount: entry.amount, // Use amount as sale amount
          profit: entry.difference, // Use difference as profit
          paidAmount: 0, // Default to unpaid
          notes: entry.notes || `Daily retail sales entry from purchase #${selectedPurchase.id}${selectedVehicle ? `, Vehicle: ${vehicles.find(v => v.id === selectedVehicle)?.vehicleNumber || selectedVehicle}` : ''}`
          // purchaseReference is auto-generated by the backend mapper, don't send it
        };
        
        console.log('DEBUG: entry.useSpecialCalculation =', entry.useSpecialCalculation);
        console.log('DEBUG: Sending saleData with useSpecialCalculation:', saleData.useSpecialCalculation);
        console.log('DEBUG: Full payload:', JSON.stringify(saleData, null, 2));
        
        return retailSalesApi.create(saleData);
      });

      await Promise.all(promises);
      
      alert(`Successfully created ${salesEntries.length} retail sales entries!`);
      
      // Reset form
      setSelectedPurchase(null);
      setSalesDate(new Date().toISOString().split('T')[0]);
      setSelectedVehicle('');
      setSalesEntries([]);
      
      // Navigate back to sales list
      navigate('/sales');
      
    } catch (error) {
      console.error('Error submitting retail sales:', error);
      alert('Error submitting retail sales. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // Calculate totals
  const totalQuantity = salesEntries.reduce((sum, entry) => sum + entry.quantity, 0);
  const totalWeight = salesEntries.reduce((sum, entry) => sum + entry.totalWeight, 0);
  const totalAmount = salesEntries.reduce((sum, entry) => sum + entry.amount, 0);
  const totalProfit = salesEntries.reduce((sum, entry) => sum + entry.difference, 0);
  
  // Calculate total shrinkage from all sales entries (per-sale shrinkage)
  const totalShrinkage = salesEntries.reduce((sum, entry) => sum + (entry.shrinkageAmount || 0), 0);
  const adjustedTotalProfit = totalProfit - totalShrinkage;
  
  // Quick fill functions for common scenarios
  const quickFillPaperRate = (rate) => {
    setCurrentEntry(prev => ({ ...prev, paperRate: rate.toString() }));
  };
  
  // Get suggested paper rate based on purchase
  const getSuggestedPaperRate = () => {
    if (selectedPurchase?.ratePerUnit) {
      return selectedPurchase.ratePerUnit * 1.15; // 15% markup as suggestion
    }
    return 0;
  };

  // Export to Excel function
  const handleExportToExcel = () => {
    if (dailySalesData.length === 0) {
      alert('No sales data to export. Please load daily sales data first.');
      return;
    }
    
    try {
      exportDailySalesToExcel(dailySalesData, dailySalesGrouped, viewDate);
    } catch (error) {
      console.error('Error exporting to Excel:', error);
      alert('Error exporting to Excel. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <LoadingSpinner />
      </div>
    );
  }

  // Filter retail customers
  const retailCustomers = customers.filter(c => String(c?.buyerType) === 'RETAILER');

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Daily Retail Sales</h1>
            <p className="mt-1 text-sm text-gray-500">
              {viewMode === 'create' 
                ? 'Select a purchase and create multiple retail sales entries for the day'
                : 'View daily retail sales data by date'
              }
            </p>
          </div>
          <div className="flex gap-2">
            <div className="flex bg-gray-100 rounded-lg p-1">
              <Button
                variant={viewMode === 'create' ? 'primary' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('create')}
              >
                Create Sales
              </Button>
              <Button
                variant={viewMode === 'view' ? 'primary' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('view')}
              >
                View Daily Sales
              </Button>
            </div>
            <Button variant="outline" onClick={() => navigate('/sales')}>
              Back to Sales
            </Button>
            {viewMode === 'view' && dailySalesData.length > 0 && (
              <Button
                variant="success"
                onClick={handleExportToExcel}
                className="bg-green-600 hover:bg-green-700 text-white"
              >
                📊 Export to Excel
              </Button>
            )}
          </div>
        </div>
        
        {/* Quick Help */}
        <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <h3 className="text-sm font-medium text-blue-900 mb-2">Quick Guide:</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-blue-800">
            <div>
              <strong>Step 1:</strong> Select a purchase to link your sales to inventory
            </div>
            <div>
              <strong>Step 2:</strong> Set the sales date and vehicle for all entries
            </div>
            <div>
              <strong>Step 3:</strong> Add multiple retail sales entries with all required fields (Ctrl+Enter to add)
            </div>
          </div>
        </div>
      </div>

      {/* CREATE MODE - Sales Entry */}
      {viewMode === 'create' && (
        <>
          {/* Purchase Selection with Management */}
          <div className="mb-4">
            <h2 className="text-base font-medium text-gray-900 mb-3">1. Select or Manage Purchase</h2>
            
            <PurchaseSelector
              selectedPurchase={selectedPurchase}
              onPurchaseSelect={handlePurchaseSelect}
              onPurchaseCreate={handlePurchaseCreate}
              onPurchaseUpdate={handlePurchaseUpdate}
              showCreateForm={showPurchaseForm}
              onToggleCreateForm={setShowPurchaseForm}
            />
          </div>

          {/* Purchase Display Table */}
          {selectedPurchase && !showPurchaseForm && (
            <div className="mb-4">
              <PurchaseDisplayTable
                selectedPurchase={selectedPurchase}
                vendors={vendors}
                vehicles={vehicles}
                onEdit={() => setShowPurchaseForm(true)}
              />
            </div>
          )}

          {/* Sales Date and Vehicle */}
          {selectedPurchase && !showPurchaseForm && (
            <Card className="mb-6">
              <div className="p-6">
                <h2 className="text-lg font-medium text-gray-900 mb-4">2. Sales Date & Vehicle</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormGroup label="Sales Date" required>
                <DatePicker
                  value={salesDate}
                  onChange={setSalesDate}
                  required
                />
              </FormGroup>
              
              <FormGroup label="Vehicle (Optional)">
                <SearchableSelect
                  options={vehicles.map(v => ({
                    value: v.id,
                    label: `${v.vehicleNumber}${v.driverName ? ` - ${v.driverName}` : ''}`,
                    searchText: `${v.vehicleNumber} ${v.driverName || ''} ${v.vehicleType || ''}`
                  }))}
                  value={selectedVehicle}
                  onChange={setSelectedVehicle}
                  placeholder={`Select vehicle (${vehicles.length} available)`}
                  searchable={true}
                />
              </FormGroup>
            </div>
          </div>
        </Card>
      )}

      {/* Themed Bulk Sales Entry */}
      {selectedPurchase && salesDate && (
        <Card className="mb-4 shadow-lg border-2 border-yellow-400" style={{ backgroundColor: '#fdbd0a' }}>
          <div className="p-4">
            {/* Compact Header */}
            <div className="mb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#601e00' }}>
                    <span className="text-white font-bold">3</span>
                  </div>
                  <h2 className="text-lg font-bold" style={{ color: '#601e00' }}>Bulk Sales Entry</h2>
                </div>
                <div className="text-white px-3 py-1 rounded-full text-sm font-semibold" style={{ backgroundColor: '#601e00' }}>
                  {salesEntries.length}/50
                </div>
              </div>
            </div>
            
            {/* Compact Entry Form */}
            <div className="bg-white rounded-lg border border-gray-200 p-4">
              {/* Input Fields - Ultra Compact Layout */}
              <div className="space-y-3">
                {/* Compact Input Row */}
                <div className="grid grid-cols-6 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Customer <span className="text-red-500">*</span>
                    </label>
                    <SearchableSelect
                      options={customers
                        .filter(c => String(c?.buyerType) === 'RETAILER')
                        .map(c => ({ value: c.id, label: c.name }))}
                      value={currentEntry.customerId}
                      onChange={(value) => setCurrentEntry(prev => ({ ...prev, customerId: value }))}
                      placeholder="Select customer..."
                      searchable={true}
                      className="h-8 text-sm border border-gray-300 rounded focus:border-blue-500"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Quantity <span className="text-red-500">*</span>
                    </label>
                    <Input
                      type="number"
                      value={currentEntry.quantity}
                      onChange={(e) => setCurrentEntry(prev => ({ ...prev, quantity: e.target.value }))}
                      placeholder="Qty"
                      min="1"
                      className="h-8 text-sm border border-gray-300 rounded focus:border-blue-500"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Weight (kg) <span className="text-red-500">*</span>
                    </label>
                    <Input
                      type="number"
                      step="0.01"
                      value={currentEntry.totalWeight}
                      onChange={(e) => setCurrentEntry(prev => ({ ...prev, totalWeight: e.target.value }))}
                      placeholder="Weight"
                      min="0.01"
                      className="h-8 text-sm border border-gray-300 rounded focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Paper Rate (₹) <span className="text-red-500">*</span>
                    </label>
                    <div className="space-y-1">
                      <Input
                        type="number"
                        step="0.01"
                        value={currentEntry.paperRate}
                        onChange={(e) => setCurrentEntry(prev => ({ ...prev, paperRate: e.target.value }))}
                        placeholder="Paper rate"
                        min="0.01"
                        className="h-8 text-sm border border-gray-300 rounded focus:border-blue-500"
                      />
                      {/* Quick select buttons for Paper Rate */}
                      {selectedPurchase && (selectedPurchase.puneRate || selectedPurchase.lifting) && (
                        <div className="flex gap-1">
                          {selectedPurchase.puneRate && (
                            <button
                              type="button"
                              onClick={() => setCurrentEntry(prev => ({ ...prev, paperRate: selectedPurchase.puneRate.toString() }))}
                              className="px-2 py-0.5 text-xs bg-blue-100 hover:bg-blue-200 text-blue-700 rounded border border-blue-300 transition-colors"
                              title="Use Pune Rate from purchase"
                            >
                              Pune: ₹{selectedPurchase.puneRate}
                            </button>
                          )}
                          {selectedPurchase.lifting && (
                            <button
                              type="button"
                              onClick={() => setCurrentEntry(prev => ({ ...prev, paperRate: selectedPurchase.lifting.toString() }))}
                              className="px-2 py-0.5 text-xs bg-green-100 hover:bg-green-200 text-green-700 rounded border border-green-300 transition-colors"
                              title="Use Lifting from purchase"
                            >
                              Lifting: ₹{selectedPurchase.lifting}
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Minus Rate (₹) <span className="text-blue-600">+</span>
                    </label>
                    <Input
                      type="text"
                      value={currentEntry.minusRate}
                      onChange={(e) => setCurrentEntry(prev => ({ ...prev, minusRate: e.target.value }))}
                      placeholder="2 or 6+ (add 6+)"
                      className="h-8 text-sm border border-gray-300 rounded focus:border-orange-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      LIF Rate (₹)
                    </label>
                    <Input
                      type="number"
                      step="0.01"
                      value={currentEntry.lifRate}
                      onChange={(e) => setCurrentEntry(prev => ({ ...prev, lifRate: e.target.value }))}
                      placeholder="LIF rate"
                      min="0"
                      className="h-8 text-sm border border-gray-300 rounded focus:border-purple-500"
                    />
                  </div>

                  {/* Special Calculation Checkbox */}
                  <div className="flex items-center pt-5">
                    <label className="flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={currentEntry.useSpecialCalculation}
                        onChange={(e) => setCurrentEntry(prev => ({ ...prev, useSpecialCalculation: e.target.checked }))}
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                      />
                      <span className="ml-2 text-xs font-medium text-gray-700" title="Deduct 35% from weight for amount calculation">
                        35% Deduction
                      </span>
                    </label>
                  </div>
                </div>

                {/* Compact Calculated Values */}
                <div className="bg-gray-50 rounded p-2">
                  <div className="grid grid-cols-4 gap-2">
                    <div className="text-center">
                      <div className="text-xs text-gray-600 mb-1">Actual Rate</div>
                      <div className={`h-7 px-1 text-xs font-bold rounded border flex items-center justify-center ${
                        parseFloat(currentEntry.actualRate) < 0 
                          ? 'bg-red-50 text-red-700 border-red-200' 
                          : 'bg-white text-gray-700 border-gray-300'
                      }`}>
                        {currentEntry.actualRate ? formatCurrency(currentEntry.actualRate) : '₹0.00'}
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="text-xs text-gray-600 mb-1">LIF Amount</div>
                      <div className="h-7 px-1 text-xs font-bold rounded border bg-orange-50 text-orange-700 border-orange-200 flex items-center justify-center">
                        {currentEntry.lifAmount ? formatCurrency(currentEntry.lifAmount) : '₹0.00'}
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="text-xs text-gray-600 mb-1">Amount</div>
                      <div className={`h-7 px-1 text-xs font-bold rounded border flex items-center justify-center ${
                        parseFloat(currentEntry.amount) < 0 
                          ? 'bg-red-50 text-red-700 border-red-200' 
                          : 'bg-blue-50 text-blue-700 border-blue-200'
                      }`}>
                        {currentEntry.amount ? formatCurrency(currentEntry.amount) : '₹0.00'}
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="text-xs text-gray-600 mb-1">Profit</div>
                      <div className={`h-7 px-1 text-xs font-bold rounded border flex items-center justify-center ${
                        parseFloat(currentEntry.difference) < 0 
                          ? 'bg-red-50 text-red-700 border-red-200' 
                          : 'bg-green-50 text-green-700 border-green-200'
                      }`}>
                        {currentEntry.difference ? formatCurrency(currentEntry.difference) : '₹0.00'}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Compact Notes and Add Button */}
                <div className="grid grid-cols-12 gap-2 items-end">
                  <div className="col-span-8">
                    <label className="block text-xs font-medium text-gray-700 mb-1">Notes</label>
                    <Input
                      value={currentEntry.notes}
                      onChange={(e) => setCurrentEntry(prev => ({ ...prev, notes: e.target.value }))}
                      placeholder="Add notes..."
                      className="h-8 text-sm border border-gray-300 rounded focus:border-blue-500"
                    />
                  </div>
                  <div className="col-span-4">
                    <Button
                      onClick={addSalesEntry}
                      disabled={!currentEntry.customerId || !currentEntry.quantity || !currentEntry.totalWeight || !currentEntry.paperRate}
                      className="w-full h-8 px-3 text-sm font-bold bg-green-600 hover:bg-green-700 text-white rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      ✓ Add Entry
                    </Button>
                  </div>
                </div>

                {/* Ultra Compact Summary */}
                <div className="p-1 rounded border" style={{ backgroundColor: '#601e00' }}>
                  <div className="flex items-center justify-center gap-3 text-xs">
                    <div className="px-2 py-1 rounded" style={{ backgroundColor: '#fdbd0a' }}>
                      <span className="font-bold" style={{ color: '#601e00' }}>{salesEntries.length} entries</span>
                    </div>
                    <div className="px-2 py-1 rounded" style={{ backgroundColor: '#fdbd0a' }}>
                      <span className="font-bold" style={{ color: '#601e00' }}>
                        Total: {formatCurrency(salesEntries.reduce((sum, entry) => sum + parseFloat(entry.amount || 0), 0))}
                      </span>
                    </div>
                    <div className="px-2 py-1 rounded" style={{ backgroundColor: '#fdbd0a' }}>
                      <span className="font-bold" style={{ color: '#601e00' }}>
                        Profit: {formatCurrency(salesEntries.reduce((sum, entry) => sum + parseFloat(entry.difference || 0), 0))}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Warning Alert */}
              {parseFloat(currentEntry.actualRate) < 0 && (
                <div className="mt-4 p-4 bg-yellow-50 border-l-4 border-yellow-400 rounded-lg">
                  <div className="flex items-center">
                    <span className="text-yellow-600 mr-2 text-lg">⚠️</span>
                    <div>
                      <p className="text-sm font-semibold text-yellow-800">Negative Actual Rate Warning</p>
                      <p className="text-xs text-yellow-700 mt-1">
                        {(() => {
                          const minusRateParsed = parseMinusRate(currentEntry.minusRate);
                          return minusRateParsed.isAddition 
                            ? `Addition rate (+${minusRateParsed.value}) added to paper rate (₹${currentEntry.paperRate || 0}).`
                            : `Minus rate (₹${minusRateParsed.value}) is higher than paper rate (₹${currentEntry.paperRate || 0}).`;
                        })()} 
                        Actual rate: {formatCurrency(currentEntry.actualRate)}
                      </p>
                    </div>
                  </div>
                </div>
              )}
              
              {/* Info Alert for Addition */}
              {(() => {
                const minusRateParsed = parseMinusRate(currentEntry.minusRate);
                return minusRateParsed.isAddition && parseFloat(currentEntry.actualRate) >= 0;
              })() && (
                <div className="mt-4 p-4 bg-blue-50 border-l-4 border-blue-400 rounded-lg">
                  <div className="flex items-center">
                    <span className="text-blue-600 mr-2 text-lg">ℹ️</span>
                    <div>
                      <p className="text-sm font-semibold text-blue-800">Addition Rate Applied</p>
                      <p className="text-xs text-blue-700 mt-1">
                        Adding +{parseMinusRate(currentEntry.minusRate).value} to paper rate (₹{currentEntry.paperRate || 0}). 
                        Actual rate: {formatCurrency(currentEntry.actualRate)}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
            
            {/* Compact Action Buttons */}
            <div className="mt-3">
              <div className="flex gap-2 justify-center">
                <Button
                  onClick={() => {
                    const lastEntry = salesEntries[salesEntries.length - 1];
                    if (lastEntry) {
                      setCurrentEntry(prev => ({
                        ...prev,
                        paperRate: lastEntry.paperRate.toString(),
                        minusRate: lastEntry.minusRate.toString(),
                        lifRate: lastEntry.lifRate.toString()
                      }));
                    }
                  }}
                  variant="outline"
                  size="sm"
                  className="bg-white border-purple-200 text-purple-700 hover:bg-purple-50 px-3 py-1 rounded text-xs"
                  disabled={salesEntries.length === 0}
                >
                  📋 Copy Rates
                </Button>
                <Button
                  onClick={resetCurrentEntry}
                  variant="outline"
                  size="sm"
                  className="bg-white border-gray-200 text-gray-700 hover:bg-gray-50 px-3 py-1 rounded text-xs"
                >
                  🔄 Reset
                </Button>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Compact Batch Entry Mode */}
      {selectedPurchase && salesDate && (
        <Card className="mb-4 shadow-lg border-2" style={{ backgroundColor: '#fdbd0a', borderColor: '#601e00' }}>
          <div className="p-3">
            {/* Compact Header */}
            <div className="mb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#601e00' }}>
                    <span className="text-white font-bold text-sm">⚡</span>
                  </div>
                  <h3 className="text-base font-bold" style={{ color: '#601e00' }}>Batch Entry Mode</h3>
                </div>
                <div className="flex gap-1">
                  <Button
                    onClick={() => {
                      const suggestedRate = getSuggestedPaperRate();
                      const header = "CustomerName,Qty,Weight,PaperRate,MinusRate,LIFRate";
                      const template = customers
                        .filter(c => String(c?.buyerType) === 'RETAILER')
                        .slice(0, 5)
                        .map((c, index) => {
                          // Add example with + for one entry
                          const minusRate = index === 1 ? '6+' : '2';
                          return `${c.name},10,25.0,${suggestedRate || 45},${minusRate},0.5`;
                        })
                        .join('\n');
                      document.getElementById('batchEntryText').value = header + '\n' + template;
                    }}
                    size="sm"
                    className="text-white px-2 py-1 rounded text-xs"
                    style={{ backgroundColor: '#601e00' }}
                    disabled={!getSuggestedPaperRate()}
                  >
                    📝 Template
                  </Button>
                  <Button
                    onClick={() => {
                      const batchText = document.getElementById('batchEntryText').value;
                      if (batchText.trim()) {
                        processBatchEntry(batchText);
                      } else {
                        alert('Please enter batch data first');
                      }
                    }}
                    size="sm"
                    className="text-white px-2 py-1 rounded text-xs"
                    style={{ backgroundColor: '#601e00' }}
                  >
                    🚀 Process
                  </Button>
                </div>
              </div>
            </div>
            
            {/* Compact Batch Entry Form */}
            <div className="bg-white p-3 rounded-lg border border-gray-200">
              {/* Field Names Header */}
              <div className="mb-2">
                <div className="bg-gray-100 p-2 rounded text-xs font-mono text-gray-700 border">
                  <strong>Field Order:</strong> CustomerName, Qty, Weight, PaperRate, MinusRate, LIFRate<br/>
                  <strong>MinusRate:</strong> Use "2" to subtract, "6+" to add to paper rate
                </div>
              </div>
              
              <div className="mb-2">
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  📝 Batch Entry Data (CSV Format)
                </label>
                <textarea
                  id="batchEntryText"
                  placeholder="CustomerName,Qty,Weight,PaperRate,MinusRate,LIFRate&#10;John Doe,10,25.5,45.2,2,0.5&#10;Jane Smith,15,30.0,45.2,1.5,0.3&#10;Mike Johnson,20,40.0,45.2,2.5,0.8"
                  className="w-full h-24 text-xs border border-gray-300 rounded p-2 resize-y font-mono bg-white text-gray-900 focus:border-purple-500"
                  style={{ minHeight: '96px' }}
                />
              </div>
              
              {/* Compact Tips */}
              <div className="bg-blue-50 p-2 rounded border border-blue-200">
                <div className="flex items-center gap-4 text-xs text-blue-700">
                  <span className="font-bold">💡 Tips:</span>
                  <span>• Copy from Excel</span>
                  <span>• Use Template button</span>
                  <span>• Names auto-matched</span>
                  <span>• Auto-calculated</span>
                </div>
              </div>
              
              {/* Compact Actions */}
              <div className="mt-2 flex gap-2">
                <Button
                  onClick={() => document.getElementById('batchEntryText').value = ''}
                  variant="outline"
                  size="sm"
                  className="bg-white border-gray-200 text-gray-700 hover:bg-gray-50 px-2 py-1 rounded text-xs"
                >
                  🗑️ Clear
                </Button>
                <Button
                  onClick={() => {
                    const textarea = document.getElementById('batchEntryText');
                    const lines = textarea.value.split('\n');
                    const validLines = lines.filter(line => line.trim() && line.includes(',') && !line.startsWith('CustomerName'));
                    document.getElementById('lineCount').textContent = validLines.length;
                  }}
                  variant="outline"
                  size="sm"
                  className="bg-white border-blue-200 text-blue-700 hover:bg-blue-50 px-2 py-1 rounded text-xs"
                >
                  📊 Count: <span id="lineCount" className="font-bold">0</span>
                </Button>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Modern Sales Entries List */}
      {salesEntries.length > 0 && (
        <Card className="mb-6 shadow-lg border-0 bg-gradient-to-br from-white to-gray-50">
          <div className="p-6">
            {/* Modern Header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center">
                  <span className="text-white font-bold text-lg">4</span>
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Sales Entries Added</h2>
                  <p className="text-sm text-gray-600">{salesEntries.length} entries ready for submission</p>
                </div>
              </div>
              
              {/* Quick Stats */}
              <div className="flex gap-3">
                <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-4 py-2 rounded-full text-sm font-semibold shadow-md">
                  Total: {formatCurrency(salesEntries.reduce((sum, entry) => sum + parseFloat(entry.amount || 0), 0))}
                </div>
                <div className="bg-gradient-to-r from-green-500 to-green-600 text-white px-4 py-2 rounded-full text-sm font-semibold shadow-md">
                  Profit: {formatCurrency(salesEntries.reduce((sum, entry) => sum + parseFloat(entry.difference || 0), 0))}
                </div>
              </div>
            </div>
            
            {/* Modern Table */}
            <div className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Customer
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Qty
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Weight
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Paper Rate
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Minus
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actual Rate
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Amount
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      LIF Rate
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      LIF Amount
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Profit
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {salesEntries.map((entry) => (
                    <tr key={entry.id}>
                      <td className="px-4 py-2 whitespace-nowrap text-sm font-medium text-gray-900">
                        {entry.customerName}
                      </td>
                      <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">
                        {entry.quantity}
                      </td>
                      <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">
                        {entry.totalWeight} kg
                      </td>
                      <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">
                        {formatCurrency(entry.paperRate)}
                      </td>
                      <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">
                        {formatCurrency(entry.minusRate)}
                      </td>
                      <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">
                        {formatCurrency(entry.actualRate)}
                      </td>
                      <td className="px-4 py-2 whitespace-nowrap text-sm font-medium text-blue-600">
                        {formatCurrency(entry.amount)}
                      </td>
                      <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">
                        {formatCurrency(entry.lifRate)}
                      </td>
                      <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">
                        {formatCurrency(entry.lifAmount)}
                      </td>
                      <td className="px-4 py-2 whitespace-nowrap text-sm font-medium text-green-600">
                        {formatCurrency(entry.difference)}
                      </td>
                      <td className="px-4 py-2 whitespace-nowrap text-sm font-medium">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => removeSalesEntry(entry.id)}
                        >
                          Remove
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-gray-50">
                  <tr>
                    <td className="px-4 py-2 whitespace-nowrap text-sm font-bold text-gray-900">
                      Total
                    </td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm font-bold text-gray-900">
                      {totalQuantity}
                    </td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm font-bold text-gray-900">
                      {totalWeight.toFixed(2)} kg
                    </td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">-</td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">-</td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">-</td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm font-bold text-blue-600">
                      {formatCurrency(totalAmount)}
                    </td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">-</td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">-</td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm font-bold text-green-600">
                      <div>
                        <div>{formatCurrency(totalProfit)}</div>
                        {totalShrinkage > 0 && (
                          <div className="text-xs text-red-500">
                            - Shrinkage: {formatCurrency(totalShrinkage)}
                          </div>
                        )}
                        {totalShrinkage > 0 && (
                          <div className="text-xs font-bold text-green-700 border-t border-green-200 pt-1">
                            Net: {formatCurrency(adjustedTotalProfit)}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500">-</td>
                  </tr>
                </tfoot>
              </table>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Submit Button */}
      {salesEntries.length > 0 && (
        <Card>
          <div className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-medium text-gray-900">Ready to Submit</h3>
                <p className="text-xs text-gray-500">
                  {salesEntries.length} entries • Amount: {formatCurrency(totalAmount)} • 
                  Profit: {formatCurrency(totalProfit)}
                  {totalShrinkage > 0 && (
                    <span className="text-red-600"> - Shrinkage: {formatCurrency(totalShrinkage)} = Net: <span className="font-semibold text-green-600">{formatCurrency(adjustedTotalProfit)}</span></span>
                  )}
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSalesEntries([])}
                  disabled={submitting}
                >
                  Clear All
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={submitAllSales}
                  disabled={submitting}
                  loading={submitting}
                >
                  {submitting ? 'Submitting...' : `Submit ${salesEntries.length} Sales`}
                </Button>
              </div>
            </div>
          </div>
        </Card>
      )}
        </>
      )}

      {/* VIEW MODE - Daily Sales Data */}
      {viewMode === 'view' && (
        <>
          {/* Date Selection for Viewing */}
          <Card className="mb-6">
            <div className="p-6">
              <h2 className="text-lg font-medium text-gray-900 mb-4">Select Date to View Daily Sales</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormGroup label="View Date" required>
                  <DatePicker
                    value={viewDate}
                    onChange={handleViewDateChange}
                    required
                  />
                </FormGroup>
                
                <div className="flex items-end gap-2">
                  <Button
                    onClick={() => loadDailySalesData(viewDate)}
                    disabled={loadingDailySales}
                    loading={loadingDailySales}
                  >
                    {loadingDailySales ? 'Loading...' : 'Load Daily Sales'}
                  </Button>
                </div>
                
                <div className="flex items-end justify-end gap-2">
                  <div className="text-sm text-gray-600">
                    {dailySalesData.length > 0 && (
                      <span>{dailySalesData.length} sales entries found</span>
                    )}
                  </div>
                  {dailySalesData.length > 0 && (
                    <Button
                      variant="success"
                      size="sm"
                      onClick={handleExportToExcel}
                      className="bg-green-600 hover:bg-green-700 text-white"
                    >
                      📊 Export to Excel
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </Card>

          {/* Daily Sales Data Display */}
          {dailySalesData.length > 0 && (
            <>
              {/* Group by Purchase */}
              {Object.entries(dailySalesGrouped).map(([groupKey, group]) => (
                <Card key={groupKey} className="mb-6">
                  <div className="p-6">
                    {/* Purchase Details Header */}
                    {group.purchaseInfo ? (
                      <div className="mb-4 p-4 bg-blue-50 rounded-lg">
                        <h3 className="font-medium text-blue-900 mb-3">Purchase Details - #{group.purchaseInfo.id}</h3>
                        
                        {/* Purchase Information Table */}
                        <div className="overflow-x-auto">
                          <table className="min-w-full divide-y divide-blue-200">
                            <thead className="bg-blue-100">
                              <tr>
                                <th className="px-3 py-2 text-left text-xs font-medium text-blue-700 uppercase tracking-wider">Date</th>
                                <th className="px-3 py-2 text-left text-xs font-medium text-blue-700 uppercase tracking-wider">Vendor Name</th>
                                <th className="px-3 py-2 text-left text-xs font-medium text-blue-700 uppercase tracking-wider">Quantity</th>
                                <th className="px-3 py-2 text-left text-xs font-medium text-blue-700 uppercase tracking-wider">Weight</th>
                                <th className="px-3 py-2 text-left text-xs font-medium text-blue-700 uppercase tracking-wider">Rate</th>
                                <th className="px-3 py-2 text-left text-xs font-medium text-blue-700 uppercase tracking-wider">Amount</th>
                                <th className="px-3 py-2 text-left text-xs font-medium text-blue-700 uppercase tracking-wider">Pune Rate</th>
                                <th className="px-3 py-2 text-left text-xs font-medium text-blue-700 uppercase tracking-wider">Lifting</th>
                                <th className="px-3 py-2 text-left text-xs font-medium text-blue-700 uppercase tracking-wider">Today's Shrinkage</th>
                              </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-blue-100">
                              <tr>
                                <td className="px-3 py-2 whitespace-nowrap text-sm text-blue-900 font-medium">
                                  {formatDate(group.purchaseInfo.purchaseDate)}
                                </td>
                                <td className="px-3 py-2 whitespace-nowrap text-sm text-blue-900 font-medium">
                                  {group.purchaseInfo.vendorName || 'Unknown'}
                                </td>
                                <td className="px-3 py-2 whitespace-nowrap text-sm text-blue-900">
                                  {group.purchaseInfo.quantity} birds
                                </td>
                                <td className="px-3 py-2 whitespace-nowrap text-sm text-blue-900">
                                  {group.purchaseInfo.totalWeight} kg
                                </td>
                                <td className="px-3 py-2 whitespace-nowrap text-sm text-blue-900">
                                  {formatCurrency(group.purchaseInfo.ratePerUnit || 0)}
                                </td>
                                <td className="px-3 py-2 whitespace-nowrap text-sm text-blue-900 font-semibold">
                                  {formatCurrency(group.purchaseInfo.totalAmount || 0)}
                                </td>
                                <td className="px-3 py-2 whitespace-nowrap text-sm text-blue-900">
                                  {group.purchaseInfo.puneRate ? formatCurrency(group.purchaseInfo.puneRate) : '-'}
                                </td>
                                <td className="px-3 py-2 whitespace-nowrap text-sm text-blue-900">
                                  {group.purchaseInfo.lifting ? formatCurrency(group.purchaseInfo.lifting) : '-'}
                                </td>
                                <td className="px-3 py-2 whitespace-nowrap text-sm">
                                  {(() => {
                                    // Get shrinkage from first sale (all sales on same day have same shrinkage)
                                    const firstSale = group.sales[0];
                                    if (firstSale && firstSale.shrinkageAmount) {
                                      return (
                                        <div className="text-xs">
                                          <div className="text-orange-600 font-medium">
                                            {firstSale.weightShrinkage?.toFixed(2)} kg
                                          </div>
                                          <div className="text-blue-900">
                                            {firstSale.shrinkagePercentage?.toFixed(2)}%
                                          </div>
                                          <div className="text-red-600 font-semibold">
                                            {formatCurrency(firstSale.shrinkageAmount)}
                                          </div>
                                        </div>
                                      );
                                    }
                                    return '-';
                                  })()}
                                </td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                        
                        {/* Additional Purchase Info */}
                        {(group.purchaseInfo.sourceFarm || group.vehicleNumber) && (
                          <div className="mt-3 pt-3 border-t border-blue-200">
                            <div className="grid grid-cols-2 gap-4 text-sm">
                              {group.purchaseInfo.sourceFarm && (
                                <div>
                                  <span className="text-blue-700 font-medium">Source Farm:</span>
                                  <span className="text-blue-900 ml-2">{group.purchaseInfo.sourceFarm}</span>
                                </div>
                              )}
                              {group.vehicleNumber && (
                                <div>
                                  <span className="text-blue-700 font-medium">Vehicle:</span>
                                  <span className="text-blue-900 ml-2">{group.vehicleNumber}</span>
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="mb-4 p-4 bg-gray-50 rounded-lg">
                        <h3 className="font-medium text-gray-700 mb-2">Sales without Purchase Link</h3>
                        <p className="text-sm text-gray-600">These sales entries are not linked to a specific purchase.</p>
                      </div>
                    )}

                    {/* Sales Entries Table */}
                    <h4 className="text-md font-medium text-gray-900 mb-3">
                      Sales Entries ({group.sales.length})
                    </h4>
                    
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Customer
                            </th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Qty
                            </th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Weight
                            </th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Paper Rate
                            </th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Minus
                            </th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Actual Rate
                            </th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Amount
                            </th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              LIF Rate
                            </th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              LIF Amount
                            </th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Profit
                            </th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Payment
                            </th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Actions
                            </th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {group.sales.map((sale) => (
                            <tr key={sale.id}>
                              <td className="px-4 py-2 whitespace-nowrap text-sm font-medium text-gray-900">
                                {sale.customerName}
                              </td>
                              <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">
                                {sale.quantity}
                              </td>
                              <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">
                                {sale.totalWeight} kg
                              </td>
                              <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">
                                {formatCurrency(sale.paperRate || 0)}
                              </td>
                              <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">
                                {formatCurrency(sale.minusRate || 0)}
                              </td>
                              <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">
                                {formatCurrency(sale.actualRate || 0)}
                              </td>
                              <td className="px-4 py-2 whitespace-nowrap text-sm font-medium text-blue-600">
                                {formatCurrency(sale.amount || 0)}
                              </td>
                              <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">
                                {formatCurrency(sale.lifRate || 0)}
                              </td>
                              <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">
                                {formatCurrency(sale.lifAmount || 0)}
                              </td>
                              <td className="px-4 py-2 whitespace-nowrap text-sm font-medium text-green-600">
                                {formatCurrency(sale.difference || 0)}
                              </td>
                              <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                  sale.paymentStatus === 'PAID' 
                                    ? 'bg-green-100 text-green-800' 
                                    : sale.paymentStatus === 'PARTIAL'
                                    ? 'bg-yellow-100 text-yellow-800'
                                    : 'bg-red-100 text-red-800'
                                }`}>
                                  {sale.paymentStatus || 'PENDING'}
                                </span>
                              </td>
                              <td className="px-4 py-2 whitespace-nowrap text-sm font-medium">
                                <div className="flex gap-1">
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => navigate(`/sales/retail/${sale.id}`)}
                                  >
                                    View
                                  </Button>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => navigate(`/sales/retail/${sale.id}/edit`)}
                                  >
                                    Edit
                                  </Button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                        <tfoot className="bg-gray-50">
                          <tr>
                            <td className="px-4 py-2 whitespace-nowrap text-sm font-bold text-gray-900">
                              Total ({group.sales.length})
                            </td>
                            <td className="px-4 py-2 whitespace-nowrap text-sm font-bold text-gray-900">
                              {group.sales.reduce((sum, sale) => sum + (sale.quantity || 0), 0)}
                            </td>
                            <td className="px-4 py-2 whitespace-nowrap text-sm font-bold text-gray-900">
                              {group.sales.reduce((sum, sale) => sum + (sale.totalWeight || 0), 0).toFixed(2)} kg
                            </td>
                            <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">-</td>
                            <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">-</td>
                            <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">-</td>
                            <td className="px-4 py-2 whitespace-nowrap text-sm font-bold text-blue-600">
                              {formatCurrency(group.sales.reduce((sum, sale) => sum + (sale.amount || 0), 0))}
                            </td>
                            <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">-</td>
                            <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">-</td>
                            <td className="px-4 py-2 whitespace-nowrap text-sm font-bold text-green-600">
                              {(() => {
                                const groupProfit = group.sales.reduce((sum, sale) => sum + (sale.difference || 0), 0);
                                return formatCurrency(groupProfit);
                              })()}
                            </td>
                            <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">-</td>
                          </tr>
                          {(() => {
                            const groupProfit = group.sales.reduce((sum, sale) => sum + (sale.difference || 0), 0);
                            // Get shrinkage from first sale (same as Purchase Details section above)
                            const firstSale = group.sales[0];
                            const groupShrinkage = (firstSale && firstSale.shrinkageAmount) ? firstSale.shrinkageAmount : 0;
                            const netProfit = groupProfit - groupShrinkage;
                            
                            if (groupShrinkage > 0) {
                              return (
                                <>
                                  <tr className="bg-red-50">
                                    <td colSpan="9" className="px-4 py-2 text-right text-sm font-medium text-gray-700">
                                      Less: Shrinkage
                                    </td>
                                    <td className="px-4 py-2 whitespace-nowrap text-sm font-bold text-red-600">
                                      {formatCurrency(groupShrinkage)}
                                    </td>
                                    <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">-</td>
                                  </tr>
                                  <tr className="bg-green-50">
                                    <td colSpan="9" className="px-4 py-2 text-right text-sm font-bold text-gray-900">
                                      Net Profit
                                    </td>
                                    <td className="px-4 py-2 whitespace-nowrap text-sm font-bold text-green-700">
                                      {formatCurrency(netProfit)}
                                    </td>
                                    <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">-</td>
                                  </tr>
                                </>
                              );
                            }
                            return null;
                          })()}
                        </tfoot>
                      </table>
                    </div>
                  </div>
                </Card>
              ))}

              {/* Overall Summary */}
              <Card>
                <div className="p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Daily Summary for {formatDate(viewDate)}</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <div className="text-sm font-medium text-blue-700">Total Sales</div>
                      <div className="text-2xl font-bold text-blue-900">{dailySalesData.length}</div>
                    </div>
                    <div className="bg-green-50 p-4 rounded-lg">
                      <div className="text-sm font-medium text-green-700">Total Quantity</div>
                      <div className="text-2xl font-bold text-green-900">
                        {dailySalesData.reduce((sum, sale) => sum + (sale.quantity || 0), 0)}
                      </div>
                    </div>
                    <div className="bg-purple-50 p-4 rounded-lg">
                      <div className="text-sm font-medium text-purple-700">Total Amount</div>
                      <div className="text-2xl font-bold text-purple-900">
                        {formatCurrency(dailySalesData.reduce((sum, sale) => sum + (sale.amount || 0), 0))}
                      </div>
                    </div>
                    <div className="bg-orange-50 p-4 rounded-lg">
                      <div className="text-sm font-medium text-orange-700">Total Profit</div>
                      <div className="text-2xl font-bold text-orange-900">
                        {formatCurrency(dailySalesData.reduce((sum, sale) => sum + (sale.difference || 0), 0))}
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            </>
          )}

          {/* No Data Message */}
          {!loadingDailySales && dailySalesData.length === 0 && viewDate && (
            <Card>
              <div className="p-6 text-center">
                <div className="text-gray-500">
                  <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <h3 className="mt-2 text-sm font-medium text-gray-900">No sales data found</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    No retail sales entries were found for {formatDate(viewDate)}.
                  </p>
                  <div className="mt-6 space-y-3">
                    <Button
                      onClick={() => {
                        setSalesDate(viewDate);
                        setViewMode('create');
                      }}
                      variant="primary"
                    >
                      Create Sales for This Date
                    </Button>
                    <div className="text-xs text-gray-400">
                      <p>Try selecting a different date or check the previous day.</p>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          const previousDay = new Date(viewDate);
                          previousDay.setDate(previousDay.getDate() - 1);
                          const prevDateStr = previousDay.toISOString().split('T')[0];
                          setViewDate(prevDateStr);
                          loadDailySalesData(prevDateStr);
                        }}
                        className="mt-2"
                      >
                        Try Previous Day ({(() => {
                          const prev = new Date(viewDate);
                          prev.setDate(prev.getDate() - 1);
                          return prev.toISOString().split('T')[0];
                        })()})
                      </Button>

                    </div>
                  </div>
                </div>
              </div>
            </Card>
          )}
        </>
      )}




    </div>
  );
};

export default DailySalesPage;