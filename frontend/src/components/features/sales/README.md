# Enhanced Retail Sales with Purchase Management

This module provides enhanced retail sales functionality with integrated purchase management capabilities.

## Features

### 1. PurchaseSelector Component
- **Select existing purchases** from a searchable dropdown
- **Create new purchases** directly within the sales form
- **Edit existing purchases** inline
- **Auto-selection** of newly created/edited purchases
- **Comprehensive validation** for purchase data

### 2. PurchaseDisplayTable Component
- **Excel-like table format** showing all purchase details
- **Pipe-separated format** for easy copying
- **Summary cards** with key metrics
- **Edit functionality** to modify purchase details
- **Responsive design** for mobile and desktop

### 3. Enhanced Retail Sales Form
- **Purchase integration** - link sales to specific purchases
- **Auto-calculated fields** based on purchase data
- **Suggested rates** from purchase information
- **Complete purchase management** without leaving the sales form

## Usage

### In RetailSalesFormPage.js
```javascript
import { PurchaseSelector, PurchaseDisplayTable } from '../../components/features/sales';

// State management
const [selectedPurchase, setSelectedPurchase] = useState(null);
const [showPurchaseForm, setShowPurchaseForm] = useState(false);

// Handlers
const handlePurchaseSelect = (purchase) => {
  setSelectedPurchase(purchase);
  setForm(prev => ({ ...prev, purchaseId: purchase?.id || '' }));
};

// Components
<PurchaseSelector
  selectedPurchase={selectedPurchase}
  onPurchaseSelect={handlePurchaseSelect}
  onPurchaseCreate={handlePurchaseCreate}
  onPurchaseUpdate={handlePurchaseUpdate}
  showCreateForm={showPurchaseForm}
  onToggleCreateForm={setShowPurchaseForm}
/>

<PurchaseDisplayTable
  selectedPurchase={selectedPurchase}
  vendors={vendors}
  vehicles={vehicles}
  onEdit={() => setShowPurchaseForm(true)}
/>
```

### In DailySalesPage.js
The same components are integrated for batch retail sales entry with purchase management.

## Data Flow

1. **Purchase Selection**: User selects existing purchase or creates new one
2. **Purchase Display**: Selected purchase shown in Excel-like format
3. **Sales Entry**: Retail sales linked to selected purchase
4. **Auto-calculation**: Rates and amounts calculated based on purchase data
5. **Submission**: Sales saved with purchase relationship

## API Integration

- **Purchase API**: Full CRUD operations for purchases
- **Vendor API**: Vendor selection and management
- **Vehicle API**: Vehicle assignment to purchases
- **Retail Sales API**: Enhanced with purchase relationship handling

## Backend Support

The backend properly handles:
- Purchase-to-retail-sale relationships
- Null purchase handling for standalone sales
- Auto-calculation of profit margins
- Audit logging for all operations

## Benefits

1. **Streamlined Workflow**: Create/edit purchases without leaving sales form
2. **Data Consistency**: Automatic linking between purchases and sales
3. **Better Tracking**: Complete audit trail from purchase to sale
4. **Improved UX**: Excel-like display format familiar to users
5. **Mobile Friendly**: Responsive design works on all devices