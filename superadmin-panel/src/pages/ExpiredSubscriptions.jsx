import React, { useState, useEffect } from 'react';
import AnalyticsHeader from '../components/AnalyticsHeader';
import SubscriptionTable from '../components/SubscriptionTable';
import api from '../services/api';

const toast = {
  error: (msg) => console.error(msg),
  success: (msg) => console.log(msg)
};


const ExpiredSubscriptions = () => {
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchExpired = async () => {
      try {
        const response = await api.get('/subscriptions/expired');
        setSubscriptions(response.data);
      } catch (error) {
        console.error('Error fetching expired subscriptions:', error);
        toast.error('Failed to load expired subscriptions');
      } finally {
        setLoading(false);
      }
    };
    fetchExpired();
  }, []);

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <AnalyticsHeader 
        title="Expired Subscriptions" 
        description="Records of subscriptions that have exceeded their end date."
      />

      {loading ? (
        <div className="p-12 text-center text-slate-500 font-medium">Loading expired subscriptions...</div>
      ) : (
        <SubscriptionTable subscriptions={subscriptions} type="expired" />
      )}
    </div>
  );
};

export default ExpiredSubscriptions;
