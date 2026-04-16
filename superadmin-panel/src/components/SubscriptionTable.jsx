import React from 'react';
import { Building2, Calendar, CreditCard } from 'lucide-react';
const SubscriptionTable = ({ subscriptions, type = 'active' }) => {
  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleDateString('en-US', { 
      month: 'short', 
      day: '2-digit', 
      year: 'numeric' 
    });
  };

  if (!subscriptions || subscriptions.length === 0) {
    return (
      <div className="bg-white rounded-2xl p-12 text-center shadow-sm border border-slate-100">
        <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
          <Building2 className="w-8 h-8 text-slate-300" />
        </div>
        <h3 className="text-lg font-semibold text-slate-800">No subscriptions found</h3>
        <p className="text-slate-500">There are no {type} subscriptions to display at this time.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/50 border-b border-slate-100">
              <th className="px-6 py-4 text-sm font-bold text-slate-600 uppercase tracking-wider">Company</th>
              <th className="px-6 py-4 text-sm font-bold text-slate-600 uppercase tracking-wider">Plan Details</th>
              <th className="px-6 py-4 text-sm font-bold text-slate-600 uppercase tracking-wider">Dates</th>
              <th className="px-6 py-4 text-sm font-bold text-slate-600 uppercase tracking-wider">Status</th>
              <th className="px-6 py-4 text-sm font-bold text-slate-600 uppercase tracking-wider text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {subscriptions.map((sub) => (
              <tr key={sub.id} className="hover:bg-slate-50/50 transition-colors group">
                <td className="px-6 py-5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-amber-50 rounded-lg flex items-center justify-center text-amber-600 font-bold">
                      {sub.company_name?.charAt(0)}
                    </div>
                    <div>
                      <div className="font-bold text-slate-800">{sub.company_name}</div>
                      <div className="text-xs text-slate-500">ID: #{sub.id}</div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-5">
                  <div className="flex flex-col">
                    <span className="font-semibold text-slate-700">{sub.plan_name}</span>
                    <span className="text-xs text-slate-500 flex items-center gap-1">
                      <CreditCard className="w-3 h-3" /> {sub.payment_status || 'PAID'}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-5">
                  <div className="text-sm">
                    <div className="flex items-center gap-2 text-slate-700">
                      <Calendar className="w-3 h-3 text-slate-400" />
                      {formatDate(sub.start_date)}
                    </div>
                    <div className="text-xs text-slate-400 mt-1">
                      to {formatDate(sub.end_date)}
                    </div>
                  </div>
                </td>
                <td className="px-6 py-5">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${
                    sub.status === 'ACTIVE' 
                    ? 'bg-emerald-100 text-emerald-700' 
                    : 'bg-rose-100 text-rose-700'
                  }`}>
                    {sub.status}
                  </span>
                </td>
                <td className="px-6 py-5 text-right font-black text-slate-900">
                  ₹{sub.price?.toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default SubscriptionTable;
