import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FiSearch, FiFilter, FiMoreVertical, FiCheckCircle, FiXCircle, FiExternalLink } from 'react-icons/fi';

const SuperAdminCompanies = () => {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        const response = await axios.get('/api/superadmin/companies');
        setCompanies(response.data);
      } catch (error) {
        console.error('Error fetching companies:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchCompanies();
  }, []);

  const filteredCompanies = companies.filter(company => 
    company.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (company.ownerName && company.ownerName.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="p-8 space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-secondary-900">Manage <span className="text-indigo-600">Companies</span></h1>
          <p className="text-secondary-500 font-medium">Directory of all business entities on the platform.</p>
        </div>
        <div className="flex gap-4">
          <div className="relative">
            <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-secondary-400" />
            <input 
              type="text" 
              placeholder="Search by name or owner..." 
              className="pl-11 pr-4 py-3 bg-white border border-secondary-200 rounded-2xl w-full md:w-80 focus:ring-2 ring-indigo-500 outline-none transition-all shadow-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button className="p-3 bg-white border border-secondary-200 rounded-2xl hover:bg-secondary-50 transition-colors shadow-sm">
            <FiFilter size={20} className="text-secondary-600" />
          </button>
        </div>
      </div>

      <div className="bg-white/80 backdrop-blur-lg border border-white/20 rounded-[2rem] shadow-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-secondary-50/50">
                <th className="px-6 py-5 text-sm font-bold text-secondary-600 uppercase tracking-wider">Company Name</th>
                <th className="px-6 py-5 text-sm font-bold text-secondary-600 uppercase tracking-wider">Owner & Plan</th>
                <th className="px-6 py-5 text-sm font-bold text-secondary-600 uppercase tracking-wider">Status</th>
                <th className="px-6 py-5 text-sm font-bold text-secondary-600 uppercase tracking-wider">Subscription</th>
                <th className="px-6 py-5 text-sm font-bold text-secondary-600 uppercase tracking-wider">Created At</th>
                <th className="px-6 py-5 text-sm font-bold text-secondary-600 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-secondary-100">
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center text-secondary-500 font-medium italic">Loading companies...</td>
                </tr>
              ) : filteredCompanies.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center text-secondary-500">No companies found.</td>
                </tr>
              ) : filteredCompanies.map((company) => (
                <tr key={company.id} className="hover:bg-secondary-50/50 transition-colors group">
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-100 to-indigo-50 flex items-center justify-center text-indigo-600 font-black text-lg shadow-sm border border-indigo-200/50">
                        {company.name.charAt(0)}
                      </div>
                      <div>
                        <div className="font-bold text-secondary-900">{company.name}</div>
                        <div className="text-xs text-secondary-500 font-medium">ID: #{company.id}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <div className="text-secondary-700 font-semibold">{company.ownerName || 'N/A'}</div>
                    <div className="text-xs font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 inline-block mt-1">
                      {company.subscriptionPlan || 'FREE'}
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <div className={`flex items-center gap-1.5 font-bold text-xs px-3 py-1.5 rounded-xl w-fit ${company.isActive !== false ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                      {company.isActive !== false ? <FiCheckCircle /> : <FiXCircle />}
                      {company.isActive !== false ? 'ACTIVE' : 'INACTIVE'}
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex flex-col">
                      <span className="text-sm font-bold text-secondary-700">{company.subscriptionStatus || 'N/A'}</span>
                      <span className="text-xs text-secondary-400">Valid till Dec 2024</span>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <div className="text-secondary-600 font-medium text-sm">
                      {new Date(company.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                    </div>
                  </td>
                  <td className="px-6 py-5 text-right">
                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button className="p-2.5 text-secondary-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all">
                        <FiExternalLink size={18} />
                      </button>
                      <button className="p-2.5 text-secondary-500 hover:text-secondary-900 hover:bg-secondary-100 rounded-xl transition-all">
                        <FiMoreVertical size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default SuperAdminCompanies;
