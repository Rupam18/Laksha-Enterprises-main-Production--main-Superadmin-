import React, { useState, useEffect } from 'react';
import AnalyticsHeader from '../components/AnalyticsHeader';
import SubscriptionTable from '../components/SubscriptionTable';
import api from '../services/api';

const toast = {
  error: (msg) => console.error(msg),
  success: (msg) => console.log(msg)
};

const ActiveSubscriptions = () => {
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchActive = async () => {
      try {
        const response = await api.get('/subscriptions/active');
        setSubscriptions(response.data);
      } catch (error) {
        console.error('Error fetching active subscriptions:', error);
        toast.error('Failed to load active subscriptions');
      } finally {
        setLoading(false);
      }
    };
    fetchActive();
  }, []);

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <AnalyticsHeader 
        title="Active Subscriptions" 
        description="Monitor all companies with currently valid and active plans."
      />

      {loading ? (
        <div className="p-12 text-center text-slate-500 font-medium">Loading active subscriptions...</div>
      ) : (
        <SubscriptionTable subscriptions={subscriptions} type="active" />
      )}
    </div>
  );
};

export default ActiveSubscriptions;
