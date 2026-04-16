import React from 'react';
import { AlertCircle, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

const ChartCard = ({ title, description, children, loading, error, className = "" }) => {
  return (
    <div className={`bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex flex-col ${className}`}>
      <div className="mb-6">
        <h3 className="text-xl font-bold text-slate-800">{title}</h3>
        {description && <p className="text-sm text-slate-500 font-medium">{description}</p>}
      </div>
      
      <div className="flex-1 relative min-h-[300px] flex flex-col justify-center">
        {loading ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center space-y-4 bg-white/50 backdrop-blur-[1px] z-10 rounded-xl">
            <Loader2 className="w-10 h-10 text-amber-500 animate-spin" />
            <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Gathering Data...</p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center text-center p-8 space-y-3">
            <div className="w-12 h-12 bg-rose-50 rounded-full flex items-center justify-center text-rose-500">
              <AlertCircle className="w-6 h-6" />
            </div>
            <p className="text-slate-600 font-bold">{error}</p>
            <button className="text-amber-600 font-bold text-sm hover:underline">Try Again</button>
          </div>
        ) : (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full h-full"
          >
            {children}
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default ChartCard;
