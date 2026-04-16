import { X, Sparkles, AlertCircle } from 'lucide-react';
import CompanyForm from './CompanyForm';

const AddCompanyModal = ({ isOpen, onClose, onSubmit, isSubmitting, error }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 overflow-hidden">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-500" 
        onClick={onClose}
      />

      {/* Modal Container */}
      <div className="relative w-full max-w-2xl bg-white rounded-[2.5rem] shadow-2xl shadow-indigo-500/10 overflow-hidden animate-in zoom-in-95 fade-in slide-in-from-bottom-8 duration-500 pointer-events-auto">
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600"></div>
        
        <div className="p-8 sm:p-10">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
               <div className="w-14 h-14 rounded-2xl bg-amber-500 flex items-center justify-center text-white shadow-xl shadow-amber-500/20">
                  <Sparkles className="w-8 h-8 font-black" />
               </div>
               <div>
                  <h3 className="text-2xl font-black text-slate-800 tracking-tight">Onboard New Company</h3>
                  <div className="flex items-center gap-2">
                     <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                     <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Environment: Production Stable</span>
                  </div>
               </div>
            </div>
            <button 
              onClick={onClose}
              className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all border border-slate-100"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-2xl flex items-center gap-3 text-red-600 text-sm font-bold animate-in slide-in-from-top duration-300">
               <AlertCircle className="w-5 h-5 flex-shrink-0" />
               <p>{error}</p>
            </div>
          )}

          {/* Form Content */}
          <CompanyForm onSubmit={onSubmit} isSubmitting={isSubmitting} />
        </div>
      </div>
    </div>
  );
};

export default AddCompanyModal;
