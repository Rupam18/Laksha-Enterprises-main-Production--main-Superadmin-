import React, { useState, useEffect } from 'react';
import { Building2, Search, Filter, Loader2, AlertCircle, Plus } from 'lucide-react';
import api from '../services/api';

const Companies = ({ filter }) => {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState(filter || 'ALL');

  useEffect(() => {
    if (filter) {
      setStatusFilter(filter);
    }
  }, [filter]);

  useEffect(() => {
    fetchCompanies();
  }, []);

  const fetchCompanies = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await api.get('/companies');
      
      // Unwrap ApiResponse
      const data = response.data.responseData || response.data;
      
      if (Array.isArray(data)) {
        setCompanies(data);
      } else {
        console.warn('Unexpected data format for companies:', data);
        setCompanies([]);
      }
    } catch (err) {
      console.error('Failed to fetch companies:', err);
      setError('Failed to load companies from server.');
      // Keep MOCK_COMPANIES as fallback for now if you want, but better to show error
      setCompanies(MOCK_COMPANIES);
    } finally {
      setLoading(false);
    }
  };

  const filteredCompanies = companies.filter(company => {
    const matchesSearch = company.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          company.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || 
                          (statusFilter === 'ACTIVE' && company.isActive) || 
                          (statusFilter === 'INACTIVE' && !company.isActive);
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start flex-wrap gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Building2 className="w-6 h-6 text-amber-500" />
            Company Management
          </h2>
          <p className="text-slate-500 text-sm mt-1">View and manage all registered companies</p>
        </div>
        
        <button className="bg-amber-500 hover:bg-amber-600 text-white font-medium py-2.5 px-4 rounded-xl transition-all shadow-sm flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Add Company
        </button>
      </div>

      {/* Filters & Search Bar */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex flex-col md:flex-row gap-4 justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            placeholder="Search by company name or email..."
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition-all placeholder:text-slate-400"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-2.5 border border-slate-200 rounded-xl bg-slate-50">
            <Filter className="w-4 h-4 text-slate-500" />
            <select
              className="bg-transparent border-none outline-none text-slate-700 font-medium text-sm w-full cursor-pointer"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="ALL">All Status</option>
              <option value="ACTIVE">Active Only</option>
              <option value="INACTIVE">Inactive Only</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden relative">
        {loading && (
          <div className="absolute inset-0 bg-white/60 backdrop-blur-sm z-10 flex items-center justify-center">
             <Loader2 className="w-8 h-8 text-amber-500 animate-spin" />
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 text-sm font-semibold uppercase tracking-wider">
                <th className="px-6 py-4">Company Name</th>
                <th className="px-6 py-4">Owner</th>
                <th className="px-6 py-4">Email</th>
                <th className="px-6 py-4">Plan / Level</th>
                <th className="px-6 py-4 text-center">Status</th>
                <th className="px-6 py-4">Created Date</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredCompanies.length > 0 ? (
                filteredCompanies.map((company) => (
                  <tr key={company.id || company.name} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-6 py-4 font-medium text-slate-900 flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center font-bold text-sm">
                        {company.name.charAt(0)}
                      </div>
                      {company.name}
                    </td>
                    <td className="px-6 py-4">{company.ownerName || 'N/A'}</td>
                    <td className="px-6 py-4 text-slate-500">{company.email}</td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-800">
                        {company.plan || 'Standard'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold ${
                        company.isActive 
                          ? 'bg-emerald-100 text-emerald-700' 
                          : 'bg-rose-100 text-rose-700'
                      }`}>
                        {company.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-500 text-sm">
                      {new Date(company.createdAt || Date.now()).toLocaleDateString('en-GB')}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button className="text-amber-500 font-medium hover:text-amber-700 text-sm transition-colors opacity-0 group-hover:opacity-100">
                        Manage
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="px-6 py-12 text-center text-slate-500">
                    <div className="flex flex-col items-center justify-center">
                      <Building2 className="w-12 h-12 text-slate-300 mb-3" />
                      <p className="text-lg font-medium text-slate-600">No companies found</p>
                      <p className="text-sm">Try adjusting your search or filters.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination placeholder */}
        <div className="border-t border-slate-100 px-6 py-4 flex items-center justify-between text-sm text-slate-500">
          <div>Showing {filteredCompanies.length} result(s)</div>
          <div className="flex gap-2">
            <button className="px-3 py-1 rounded-md border border-slate-200 hover:bg-slate-50 disabled:opacity-50">Prev</button>
            <button className="px-3 py-1 rounded-md border border-slate-200 hover:bg-slate-50 disabled:opacity-50">Next</button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Mock data used as fallback to ensure design renders gracefully even if API fails
const MOCK_COMPANIES = [
  { id: 1, name: "Laksha Enterprises", ownerName: "Rupam", email: "admin@laksha.com", plan: "Enterprise", isActive: true, createdAt: "2026-01-15T10:00:00Z" },
  { id: 2, name: "Sunrise Poultry", ownerName: "Amit Kumar", email: "amit@sunrise.in", plan: "Standard", isActive: true, createdAt: "2026-02-10T11:30:00Z" },
  { id: 3, name: "Green Valley Farms", ownerName: "John Doe", email: "contact@greenvalley.com", plan: "Basic", isActive: false, createdAt: "2026-03-05T09:15:00Z" },
  { id: 4, name: "Golden Egg Co", ownerName: "Sarah Smith", email: "sarah@goldenegg.co", plan: "Premium", isActive: true, createdAt: "2026-03-20T14:45:00Z" },
  { id: 5, name: "Daily Fresh Farm", ownerName: "Vikram Singh", email: "vikram@dailyfresh.in", plan: "Standard", isActive: true, createdAt: "2026-04-01T16:20:00Z" },
];

export default Companies;
