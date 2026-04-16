import React from 'react';
import { Card, Button } from '../../common';

const PurchaseDisplayTable = ({ 
  selectedPurchase, 
  vendors = [], 
  vehicles = [], 
  onEdit 
}) => {
  if (!selectedPurchase) {
    return (
      <Card>
        <div className="text-center py-8 text-gray-500">
          No purchase selected
        </div>
      </Card>
    );
  }

  const vendor = vendors.find(v => v.id === selectedPurchase.vendorId);
  const vehicle = vehicles.find(v => v.id === selectedPurchase.vehicleId);
  
  const formatDate = (dateValue) => {
    if (!dateValue) return '-';
    if (Array.isArray(dateValue) && dateValue.length >= 3) {
      const [year, month, day] = dateValue;
      return `${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')}/${year}`;
    }
    return new Date(dateValue).toLocaleDateString('en-IN');
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
    }).format(amount || 0);
  };

  // Create Excel-like display format with all fields
  const displayData = [
    ['Purchase ID', selectedPurchase.id],
    ['Vendor', vendor?.name || 'Unknown Vendor'],
    ['Company', selectedPurchase.companyName || '-'],
    ['Purchase Date', formatDate(selectedPurchase.purchaseDate)],
    ['Vehicle', vehicle?.vehicleNumber || selectedPurchase.vehicleNumber || '-'],
    ['Vehicle Filling Date', selectedPurchase.vehicleFillingDate ? formatDate(selectedPurchase.vehicleFillingDate) : '-'],
    ['Source Farm', selectedPurchase.sourceFarm || '-'],
    ['Quantity', selectedPurchase.quantity || 0],
    ['Total Weight', selectedPurchase.totalWeight ? `${selectedPurchase.totalWeight} kg` : '-'],
    ['Avg Weight per Chick', selectedPurchase.avgWeightPerChick ? `${selectedPurchase.avgWeightPerChick} kg` : '-'],
    ['Rate per Unit', formatCurrency(selectedPurchase.ratePerUnit)],
    ['Pune Rate', selectedPurchase.puneRate ? formatCurrency(selectedPurchase.puneRate) : '-'],
    ['Pune District Rate', selectedPurchase.puneDistrictRate ? formatCurrency(selectedPurchase.puneDistrictRate) : '-'],
    ['TCS Amount', selectedPurchase.tcsAmount ? formatCurrency(selectedPurchase.tcsAmount) : '-'],
    ['Lifting Amount', selectedPurchase.lifting ? formatCurrency(selectedPurchase.lifting) : '-'],
    ['Shrinkage %', selectedPurchase.shrinkage ? `${selectedPurchase.shrinkage}%` : '-'],
    ['Shrinkage Amount', selectedPurchase.shrinkageAmount ? formatCurrency(selectedPurchase.shrinkageAmount) : '-'],
    ['Mortality Count', selectedPurchase.mortalityCount || 0],
    ['Total Amount', formatCurrency(selectedPurchase.totalAmount || (selectedPurchase.quantity * selectedPurchase.ratePerUnit))],
    ['Paid Amount', formatCurrency(selectedPurchase.paidAmount)],
    ['Balance Amount', formatCurrency(selectedPurchase.balanceAmount)],
    ['Payment Status', selectedPurchase.paymentStatus || 'PENDING'],
    ['Notes', selectedPurchase.notes || '-']
  ];

  // Calculate derived values
  const saleWeight = selectedPurchase.totalWeight - (selectedPurchase.shrinkageAmount || 0);
  const shrinkagePercentage = selectedPurchase.totalWeight > 0 ? 
    ((selectedPurchase.shrinkageAmount || 0) / selectedPurchase.totalWeight * 100) : 0;

  return (
    <Card>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-semibold text-gray-900">Selected Purchase Details</h3>
            <div className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">
              ✓ Selected
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="bg-pink-100 text-pink-800 text-sm px-3 py-1 rounded-lg font-medium">
              DATE: {formatDate(selectedPurchase.purchaseDate)}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={onEdit}
            >
              Edit Purchase
            </Button>
          </div>
        </div>

        {/* Professional Purchase Summary Table */}
        <div className="overflow-x-auto border-2 border-gray-400 rounded-lg shadow-lg">
          <table className="min-w-full border-collapse bg-white">
            <thead>
              <tr className="bg-gray-200 border-b border-gray-400">
                <th className="px-4 py-4 text-center font-bold text-gray-900 border-r border-gray-400 whitespace-nowrap text-sm">Filling Date</th>
                <th className="px-4 py-4 text-center font-bold text-gray-900 border-r border-gray-400 whitespace-nowrap text-sm">Company</th>
                <th className="px-4 py-4 text-center font-bold text-gray-900 border-r border-gray-400 whitespace-nowrap text-sm">Quantity</th>
                <th className="px-4 py-4 text-center font-bold text-gray-900 border-r border-gray-400 whitespace-nowrap text-sm">Weight</th>
                <th className="px-4 py-4 text-center font-bold text-gray-900 border-r border-gray-400 whitespace-nowrap text-sm">Rate</th>
                <th className="px-4 py-4 text-center font-bold text-gray-900 border-r border-gray-400 whitespace-nowrap text-sm">Amount</th>
                <th className="px-4 py-4 text-center font-bold text-gray-900 border-r border-gray-400 whitespace-nowrap text-sm">Shrinkage</th>
                <th className="px-4 py-4 text-center font-bold text-gray-900 border-r border-gray-400 whitespace-nowrap text-sm">Shrinkage Amt</th>
                <th className="px-4 py-4 text-center font-bold text-gray-900 border-r border-gray-400 whitespace-nowrap text-sm">%</th>
                <th className="px-4 py-4 text-center font-bold text-gray-900 border-r border-gray-400 whitespace-nowrap text-sm">Pune Rate</th>
                <th className="px-4 py-4 text-center font-bold text-gray-900 border-r border-gray-400 whitespace-nowrap text-sm">Pune District</th>
                <th className="px-4 py-4 text-center font-bold text-gray-900 whitespace-nowrap text-sm">Lifting</th>
              </tr>
            </thead>
            <tbody>
              <tr className="bg-white border-b border-gray-200 hover:bg-gray-50">
                <td className="px-4 py-4 text-center border-r border-gray-200 font-bold text-gray-900 text-base whitespace-nowrap">
                  {selectedPurchase.vehicleFillingDate ? formatDate(selectedPurchase.vehicleFillingDate) : formatDate(selectedPurchase.purchaseDate)}
                </td>
                <td className="px-4 py-4 text-center border-r border-gray-200 font-bold text-blue-800 text-base whitespace-nowrap">
                  {selectedPurchase.companyName || vendor?.name || '-'}
                </td>
                <td className="px-4 py-4 text-center border-r border-gray-200 font-bold text-gray-900 text-base">
                  {selectedPurchase.quantity || '-'}
                </td>
                <td className="px-4 py-4 text-center border-r border-gray-200 font-bold text-gray-900 text-base">
                  {selectedPurchase.totalWeight || '-'}
                </td>
                <td className="px-4 py-4 text-center border-r border-gray-200 font-bold text-gray-900 text-base">
                  {selectedPurchase.ratePerUnit || '-'}
                </td>
                <td className="px-4 py-4 text-center border-r border-gray-200 font-bold text-green-800 text-base">
                  {selectedPurchase.totalAmount ? Math.round(selectedPurchase.totalAmount) : '-'}
                </td>
                <td className="px-4 py-4 text-center border-r border-gray-200 font-bold text-gray-900 text-base">
                  {selectedPurchase.shrinkage || '-'}
                </td>
                <td className="px-4 py-4 text-center border-r border-gray-200 font-bold text-red-700 text-base">
                  {selectedPurchase.shrinkageAmount || '-'}
                </td>
                <td className="px-4 py-4 text-center border-r border-gray-200 font-bold text-gray-900 text-base">
                  {selectedPurchase.totalWeight && selectedPurchase.shrinkageAmount ? 
                    ((selectedPurchase.shrinkageAmount / selectedPurchase.totalWeight) * 100).toFixed(2) : '-'}
                </td>
                <td className="px-4 py-4 text-center border-r border-gray-200 font-bold text-gray-900 text-base">
                  {selectedPurchase.puneRate || '-'}
                </td>
                <td className="px-4 py-4 text-center border-r border-gray-200 font-bold text-gray-900 text-base">
                  {selectedPurchase.puneDistrictRate || '-'}
                </td>
                <td className="px-4 py-4 text-center font-bold text-gray-900 text-base">
                  {selectedPurchase.lifting || '-'}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Quick Summary Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="bg-blue-50 p-2 rounded border">
            <div className="text-xs text-blue-600">Vehicle</div>
            <div className="font-semibold text-blue-900 text-sm">{vehicle?.vehicleNumber || 'N/A'}</div>
          </div>
          <div className="bg-green-50 p-2 rounded border">
            <div className="text-xs text-green-600">Source Farm</div>
            <div className="font-semibold text-green-900 text-sm">{selectedPurchase.sourceFarm || 'N/A'}</div>
          </div>
          <div className="bg-purple-50 p-2 rounded border">
            <div className="text-xs text-purple-600">Payment Status</div>
            <div className="font-semibold text-purple-900 text-sm">{selectedPurchase.paymentStatus || 'PENDING'}</div>
          </div>
          <div className="bg-orange-50 p-2 rounded border">
            <div className="text-xs text-orange-600">Balance</div>
            <div className="font-semibold text-orange-900 text-sm">{formatCurrency(selectedPurchase.balanceAmount || 0)}</div>
          </div>
        </div>

        {/* Copy-friendly format */}
        <details className="group">
          <summary className="cursor-pointer select-none flex items-center gap-2 text-sm text-gray-600 hover:text-gray-800">
            <svg className="w-4 h-4 transition-transform group-open:rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
            Copy-friendly format
          </summary>
          <div className="mt-2 bg-gray-50 p-3 rounded-lg">
            <div className="text-xs font-mono text-gray-800 break-all">
              Filling Date: {selectedPurchase.vehicleFillingDate ? formatDate(selectedPurchase.vehicleFillingDate) : formatDate(selectedPurchase.purchaseDate)} | Company: {selectedPurchase.companyName || vendor?.name || '-'} | Quantity: {selectedPurchase.quantity || '-'} | Weight: {selectedPurchase.totalWeight || '-'} | Rate: {selectedPurchase.ratePerUnit || '-'} | Amount: {selectedPurchase.totalAmount ? Math.round(selectedPurchase.totalAmount) : '-'} | Shrinkage: {selectedPurchase.shrinkage || '-'} | Shrinkage Amt: {selectedPurchase.shrinkageAmount || '-'} | %: {selectedPurchase.totalWeight && selectedPurchase.shrinkageAmount ? ((selectedPurchase.shrinkageAmount / selectedPurchase.totalWeight) * 100).toFixed(2) : '-'} | Pune Rate: {selectedPurchase.puneRate || '-'} | Pune District: {selectedPurchase.puneDistrictRate || '-'} | Lifting: {selectedPurchase.lifting || '-'}
            </div>
          </div>
        </details>
      </div>
    </Card>
  );
};

export default PurchaseDisplayTable;