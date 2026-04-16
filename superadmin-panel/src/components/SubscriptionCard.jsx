import React from 'react';
import { CheckCircle, ArrowUpRight } from 'lucide-react';

const SubscriptionCard = ({ plan, onUpgrade }) => {
  const isPopular = plan.popular;

  return (
    <div className={`relative bg-white rounded-2xl p-8 shadow-sm border-2 transition-all duration-300 hover:shadow-xl ${
      isPopular ? 'border-amber-500 scale-105 z-10' : 'border-transparent hover:border-amber-200'
    }`}>
      {isPopular && (
        <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-amber-500 text-white px-4 py-1 rounded-full text-sm font-bold tracking-wide shadow-md">
          MOST POPULAR
        </div>
      )}

      <div className="mb-8">
        <h3 className="text-xl font-bold text-slate-800 mb-2">{plan.plan_name}</h3>
        <div className="flex items-baseline gap-1">
          <span className="text-4xl font-black text-slate-9 slate-900">₹{plan.price.toLocaleString()}</span>
          <span className="text-slate-500 font-medium">/{plan.billing_cycle.toLowerCase().replace('ly', '')}</span>
        </div>
      </div>

      <ul className="space-y-4 mb-8">
        <li className="flex items-center gap-3 text-slate-600">
          <CheckCircle className="w-5 h-5 text-amber-500" />
          <span>Full Dashboard Access</span>
        </li>
        <li className="flex items-center gap-3 text-slate-600">
          <CheckCircle className="w-5 h-5 text-amber-500" />
          <span>Multi-tenant Isolation</span>
        </li>
        <li className="flex items-center gap-3 text-slate-600">
          <CheckCircle className="w-5 h-5 text-amber-500" />
          <span>Unlimited Audit Logs</span>
        </li>
        {plan.plan_name === 'ENTERPRISE' && (
          <li className="flex items-center gap-3 text-slate-600 font-semibold">
            <CheckCircle className="w-5 h-5 text-amber-500" />
            <span>24/7 Priority Support</span>
          </li>
        )}
      </ul>

      <button
        onClick={() => onUpgrade(plan)}
        className={`w-full py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all active:scale-95 ${
          isPopular 
          ? 'bg-amber-500 text-white hover:bg-amber-600 shadow-lg shadow-amber-200' 
          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
        }`}
      >
        <span>Get Started</span>
        <ArrowUpRight className="w-5 h-5" />
      </button>
    </div>
  );
};

export default SubscriptionCard;
