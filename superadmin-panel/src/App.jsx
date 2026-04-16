import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Companies from './pages/Companies';
import Users from './pages/Users';
import Layout from './components/Layout';
import RevenueAnalytics from './pages/RevenueAnalytics';
import GrowthAnalytics from './pages/GrowthAnalytics';
import UsageMetrics from './pages/UsageMetrics';
import SubscriptionPlans from './pages/SubscriptionPlans';
import ActiveSubscriptions from './pages/ActiveSubscriptions';
import ExpiredSubscriptions from './pages/ExpiredSubscriptions';
import SalesOverview from './pages/SalesOverview';
import ExpensesTracking from './pages/ExpensesTracking';
import ProfitAnalysis from './pages/ProfitAnalysis';
import GlobalFinancialDashboard from './pages/GlobalFinancialDashboard';
import ActivityLogs from './pages/system/ActivityLogs';
import AuditLogs from './pages/system/AuditLogs';
import ApiLogs from './pages/system/ApiLogs';
import ProfilePage from './pages/settings/ProfilePage';
import PlatformSettings from './pages/settings/PlatformSettings';

// Main Application Component
function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          
          <Route element={<Layout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            
            {/* Companies */}
            <Route path="/companies" element={<Companies />} />
            <Route path="/companies/active" element={<Companies filter="ACTIVE" />} />
            <Route path="/companies/inactive" element={<Companies filter="INACTIVE" />} />
            
            {/* Users */}
            <Route path="/users" element={<Users />} />
            <Route path="/users/admin" element={<Users filter="ADMIN" />} />
            <Route path="/users/staff" element={<Users filter="STAFF" />} />
            
            {/* Analytics */}
            <Route path="/analytics/revenue" element={<RevenueAnalytics />} />
            <Route path="/analytics/growth" element={<GrowthAnalytics />} />
            <Route path="/analytics/usage" element={<UsageMetrics />} />
            
            {/* Subscriptions */}
            <Route path="/subscriptions" element={<SubscriptionPlans />} />
            <Route path="/subscriptions/active" element={<ActiveSubscriptions />} />
            <Route path="/subscriptions/expired" element={<ExpiredSubscriptions />} />
            
            {/* Financials */}
            <Route path="/financials" element={<GlobalFinancialDashboard />} />
            <Route path="/financials/sales" element={<SalesOverview />} />
            <Route path="/financials/expenses" element={<ExpensesTracking />} />
            <Route path="/financials/profit" element={<ProfitAnalysis />} />
            
            {/* System */}
            <Route path="/system/activity-logs" element={<ActivityLogs />} />
            <Route path="/system/audit-logs" element={<AuditLogs />} />
            <Route path="/system/api-logs" element={<ApiLogs />} />
            
            {/* Settings */}
            <Route path="/settings/profile" element={<ProfilePage />} />
            <Route path="/settings/platform" element={<PlatformSettings />} />
          </Route>

          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

// Simple Placeholder Component
const Placeholder = ({ title, icon }) => (
  <div className="bg-white rounded-2xl p-12 shadow-sm border border-slate-100 flex flex-col items-center justify-center text-center space-y-4 animate-fade-in">
    <div className="w-20 h-20 bg-amber-50 rounded-3xl flex items-center justify-center text-amber-500 shadow-inner">
       <span className="text-4xl">🚀</span>
    </div>
    <div>
      <h2 className="text-2xl font-bold text-slate-800">{title}</h2>
      <p className="text-slate-500 mt-1 max-w-md mx-auto">
        This module is currently under development for the Super Admin console. 
        Real-time data for "{title}" will be displayed here once connected.
      </p>
    </div>
    <div className="pt-4 flex gap-3">
       <div className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-400 uppercase tracking-widest">
         Module: {icon}
       </div>
       <div className="px-4 py-2 bg-amber-500 text-white rounded-xl text-xs font-bold uppercase tracking-widest shadow-lg shadow-amber-500/20">
         Coming Soon
       </div>
    </div>
  </div>
);

export default App;
