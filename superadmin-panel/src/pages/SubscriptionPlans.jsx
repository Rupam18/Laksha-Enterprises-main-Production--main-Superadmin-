import React, { useState, useEffect } from 'react';
import AnalyticsHeader from '../components/AnalyticsHeader';
import SubscriptionCard from '../components/SubscriptionCard';
import api from '../services/api';
import { CreditCard, Users, Clock, TrendingUp } from 'lucide-react';

const toast = {
  error: (msg) => console.error(msg),
  success: (msg) => console.log(msg)
};


const SubscriptionPlans = () => {
  const [plans, setPlans] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [plansRes, summaryRes] = await Promise.all([
          api.get('/subscriptions/plans'),
          api.get('/subscriptions/summary')
        ]);
        setPlans(plansRes.data);
        setSummary(summaryRes.data);
      } catch (error) {
        console.error('Error fetching subscription plans:', error);
        toast.error('Failed to load subscription data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleUpgrade = (plan) => {
    toast.success(`Redirecting to upgrade flow for ${plan.plan_name}...`);
  };

  if (loading) {
    return <div className="p-8 text-center text-slate-500 font-medium">Loading subscription plans...</div>;
  }

  const metrics = [
    { label: 'Total Subscriptions', value: summary?.total || 0, icon: CreditCard, color: 'bg-blue-500' },
    { label: 'Active Plans', value: summary?.active || 0, icon: Users, color: 'bg-emerald-500' },
    { label: 'Expired', value: summary?.expired || 0, icon: Clock, color: 'bg-rose-500' },
    { label: 'Monthly Revenue', value: `₹${(summary?.monthlyRevenue || 0).toLocaleString()}`, icon: TrendingUp, color: 'bg-amber-500' },
  ];

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-10">
      <AnalyticsHeader 
        title="Subscription Plans" 
        description="Select and manage global subscription tiers for all companies."
      />

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {metrics.map((m, idx) => (
          <div key={idx} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
            <div className={`${m.color} p-3 rounded-xl text-white`}>
              <m.icon className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-500">{m.label}</p>
              <h4 className="text-2xl font-black text-slate-900">{m.value}</h4>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-8">
        {plans.map((plan) => (
          <SubscriptionCard 
            key={plan.id} 
            plan={plan} 
            onUpgrade={handleUpgrade}
          />
        ))}
      </div>
    </div>
  );
};

export default SubscriptionPlans;
