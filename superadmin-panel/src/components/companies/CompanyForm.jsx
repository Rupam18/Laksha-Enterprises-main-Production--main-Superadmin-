import React, { useState } from 'react';
import { Building2, Mail, Phone, MapPin, User, Lock, Shield, Layers, Calendar, ChevronRight } from 'lucide-react';

const CompanyForm = ({ onSubmit, isSubmitting }) => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    companyName: '',
    companyEmail: '',
    companyPhone: '',
    address: '',
    ownerName: '',
    ownerEmail: '',
    ownerPhone: '',
    password: '',
    plan: 'Standard',
    trialDays: 7,
    isActive: true
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (step < 3) {
      setStep(step + 1);
    } else {
      onSubmit(formData);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Progress Stepper */}
      <div className="flex items-center justify-between mb-8 px-4">
        <StepIndicator current={step} step={1} label="Company" />
        <div className="flex-1 h-0.5 bg-slate-100 mx-4">
           <div className={`h-full bg-amber-500 transition-all duration-500 ${step > 1 ? 'w-full' : 'w-0'}`}></div>
        </div>
        <StepIndicator current={step} step={2} label="Owner" />
        <div className="flex-1 h-0.5 bg-slate-100 mx-4">
           <div className={`h-full bg-amber-500 transition-all duration-500 ${step > 2 ? 'w-full' : 'w-0'}`}></div>
        </div>
        <StepIndicator current={step} step={3} label="Billing" />
      </div>

      {/* Step 1: Company Details */}
      {step === 1 && (
        <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
          <SectionHeader title="Company Identity" description="Basic information about the business entity." />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormInput 
              icon={<Building2 className="w-4 h-4" />} 
              label="Company Name" 
              name="companyName" 
              required
              value={formData.companyName}
              onChange={handleChange}
              placeholder="e.g. Skyline Poultry"
            />
            <FormInput 
              icon={<Mail className="w-4 h-4" />} 
              label="Company Email" 
              name="companyEmail" 
              type="email"
              required
              value={formData.companyEmail}
              onChange={handleChange}
              placeholder="contact@company.com"
            />
            <FormInput 
              icon={<Phone className="w-4 h-4" />} 
              label="Company Phone" 
              name="companyPhone" 
              value={formData.companyPhone}
              onChange={handleChange}
              placeholder="+91 98XXX XXXXX"
            />
            <FormInput 
              icon={<MapPin className="w-4 h-4" />} 
              label="Address" 
              name="address" 
              value={formData.address}
              onChange={handleChange}
              placeholder="City, State, Country"
            />
          </div>
        </div>
      )}

      {/* Step 2: Owner Details */}
      {step === 2 && (
        <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
          <SectionHeader title="Owner Credentials" description="The primary administrator account for this company." />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormInput 
              icon={<User className="w-4 h-4" />} 
              label="Full Name" 
              name="ownerName" 
              required
              value={formData.ownerName}
              onChange={handleChange}
              placeholder="e.g. John Doe"
            />
            <FormInput 
              icon={<Mail className="w-4 h-4" />} 
              label="Owner Email / Username" 
              name="ownerEmail" 
              type="email"
              required
              value={formData.ownerEmail}
              onChange={handleChange}
              placeholder="john@example.com"
            />
            <FormInput 
              icon={<Phone className="w-4 h-4" />} 
              label="Owner Phone" 
              name="ownerPhone" 
              value={formData.ownerPhone}
              onChange={handleChange}
              placeholder="+91 98XXX XXXXX"
            />
            <FormInput 
              icon={<Lock className="w-4 h-4" />} 
              label="Initial Password" 
              name="password" 
              type="password"
              required
              value={formData.password}
              onChange={handleChange}
              placeholder="••••••••"
            />
          </div>
        </div>
      )}

      {/* Step 3: Subscription & System */}
      {step === 3 && (
        <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
          <SectionHeader title="Subscription & Controls" description="Select plan and configure initial system status." />
          
          <div className="space-y-4">
            <label className="text-xs font-black text-slate-500 uppercase tracking-widest block pl-1">Select Plan</label>
            <div className="grid grid-cols-3 gap-4">
              {['Free', 'Standard', 'Premium'].map(p => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setFormData({...formData, plan: p})}
                  className={`p-4 rounded-2xl border-2 transition-all text-center ${
                    formData.plan === p 
                      ? 'border-amber-500 bg-amber-50 text-amber-700' 
                      : 'border-slate-100 bg-slate-50 text-slate-400 hover:border-slate-200'
                  }`}
                >
                  <Layers className={`w-6 h-6 mx-auto mb-2 ${formData.plan === p ? 'text-amber-500' : ''}`} />
                  <span className="text-sm font-bold">{p}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormInput 
              icon={<Calendar className="w-4 h-4" />} 
              label="Trial Period (Days)" 
              name="trialDays" 
              type="number"
              value={formData.trialDays}
              onChange={handleChange}
            />
            
            <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
               <div>
                  <p className="text-sm font-bold text-slate-700">Account Status</p>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">Enable instantly</p>
               </div>
               <label className="relative inline-flex items-center cursor-pointer">
                  <input 
                    type="checkbox" 
                    name="isActive"
                    className="sr-only peer" 
                    checked={formData.isActive}
                    onChange={handleChange}
                  />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
                </label>
            </div>
          </div>
        </div>
      )}

      {/* Footer Actions */}
      <div className="flex items-center justify-between pt-6 mt-8 border-t border-slate-100">
        <button
          type="button"
          onClick={() => step > 1 ? setStep(step - 1) : null}
          disabled={step === 1}
          className="px-6 py-2.5 text-sm font-bold text-slate-400 hover:text-slate-600 disabled:opacity-0 transition-all"
        >
          Previous Step
        </button>

        <button
          type="submit"
          disabled={isSubmitting}
          className="flex items-center gap-2 px-10 py-3 bg-slate-900 text-white rounded-xl text-sm font-black hover:bg-slate-800 active:scale-95 transition-all disabled:opacity-50 shadow-xl shadow-slate-900/10"
        >
          {isSubmitting ? (
             <span className="flex items-center gap-2">
                <Shield className="w-4 h-4 animate-pulse" />
                Creating...
             </span>
          ) : (
            <>
              {step === 3 ? 'Finalize & Create' : 'Continue to Next'}
              <ChevronRight className="w-4 h-4" />
            </>
          )}
        </button>
      </div>
    </form>
  );
};

const StepIndicator = ({ current, step, label }) => (
  <div className="flex flex-col items-center gap-2">
    <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-black transition-all ${
      current === step ? 'bg-amber-500 text-white shadow-lg shadow-amber-500/30' : 
      current > step ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-400'
    }`}>
      {current > step ? '✓' : step}
    </div>
    <span className={`text-[10px] font-black uppercase tracking-widest ${current === step ? 'text-slate-800' : 'text-slate-400'}`}>
       {label}
    </span>
  </div>
);

const SectionHeader = ({ title, description }) => (
  <div className="mb-4">
    <h4 className="text-lg font-black text-slate-800 tracking-tight">{title}</h4>
    <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">{description}</p>
  </div>
);

const FormInput = ({ icon, label, ...props }) => (
  <div className="space-y-1.5">
    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest pl-1">{label}</label>
    <div className="relative group">
      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-amber-500 transition-colors">
        {icon}
      </div>
      <input
        {...props}
        className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-sm font-bold focus:bg-white focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 outline-none transition-all placeholder:text-slate-300"
      />
    </div>
  </div>
);

export default CompanyForm;
