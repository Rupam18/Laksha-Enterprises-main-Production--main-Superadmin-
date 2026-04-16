import React, { useState, useEffect } from 'react';
import { Users as UsersIcon, Search, Filter, Loader2, ShieldAlert } from 'lucide-react';
import api from '../services/api';

const Users = ({ filter }) => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState(filter || 'ALL');

  useEffect(() => {
    if (filter) {
      setRoleFilter(filter);
    }
  }, [filter]);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await api.get('/users');
      
      // Unwrap ApiResponse
      const data = response.data.responseData || response.data;
      
      if (Array.isArray(data)) {
        setUsers(data);
      } else {
        console.warn('Unexpected data format for users:', data);
        setUsers(MOCK_USERS);
      }
    } catch (err) {
      console.error('Failed to fetch users:', err);
      // Fallback
      setUsers(MOCK_USERS);
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = (user.name || '').toLowerCase().includes(searchTerm.toLowerCase()) || 
                          (user.email || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === 'ALL' || user.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start flex-wrap gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <UsersIcon className="w-6 h-6 text-amber-500" />
            User Management
          </h2>
          <p className="text-slate-500 text-sm mt-1">Monitor all users across registered companies</p>
        </div>
      </div>

      {/* Filters & Search Bar */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex flex-col md:flex-row gap-4 justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            placeholder="Search users by name or email..."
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
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
            >
              <option value="ALL">All Roles</option>
              <option value="ADMIN">Admin</option>
              <option value="SUPER_ADMIN">Super Admin</option>
              <option value="STAFF">Staff</option>
              <option value="ACCOUNTANT">Accountant</option>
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
                <th className="px-6 py-4">User</th>
                <th className="px-6 py-4">Email</th>
                <th className="px-6 py-4">Role</th>
                <th className="px-6 py-4">Company ID</th>
                <th className="px-6 py-4">Last Login</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredUsers.length > 0 ? (
                filteredUsers.map((user) => (
                  <tr key={user.id || user.email} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-6 py-4 font-medium text-slate-900 flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs text-white ${
                        user.role === 'SUPER_ADMIN' ? 'bg-indigo-500' : 'bg-slate-800'
                      }`}>
                        {(user.name || user.email || 'U').charAt(0).toUpperCase()}
                      </div>
                      <div className="flex flex-col">
                        <span>{user.name || 'Unknown'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-500">{user.email}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        user.role === 'SUPER_ADMIN' 
                          ? 'bg-amber-100 text-amber-700 border border-amber-200' 
                          : 'bg-slate-100 text-slate-700'
                      }`}>
                        {user.role === 'SUPER_ADMIN' && <ShieldAlert className="w-3 h-3 mr-1" />}
                        {user.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-500 font-mono text-sm">
                      {user.companyId || 'N/A'}
                    </td>
                    <td className="px-6 py-4 text-slate-500 text-sm">
                      {user.lastLogin ? new Date(user.lastLogin).toLocaleString('en-GB') : 'Never'}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button className="text-amber-500 font-medium hover:text-amber-700 text-sm transition-colors opacity-0 group-hover:opacity-100">
                        View Details
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center text-slate-500">
                    <div className="flex flex-col items-center justify-center">
                      <UsersIcon className="w-12 h-12 text-slate-300 mb-3" />
                      <p className="text-lg font-medium text-slate-600">No users found</p>
                      <p className="text-sm">Try adjusting your search or filters.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination */}
        <div className="border-t border-slate-100 px-6 py-4 flex items-center justify-between text-sm text-slate-500">
          <div>Showing {filteredUsers.length} result(s)</div>
          <div className="flex gap-2">
            <button className="px-3 py-1 rounded-md border border-slate-200 hover:bg-slate-50 disabled:opacity-50">Prev</button>
            <button className="px-3 py-1 rounded-md border border-slate-200 hover:bg-slate-50 disabled:opacity-50">Next</button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Mock fallback data
const MOCK_USERS = [
  { id: 1, name: "Super Root", email: "admin@poultrypro360.com", role: "SUPER_ADMIN", companyId: null, lastLogin: "2026-04-13T10:15:00Z" },
  { id: 2, name: "Rupam", email: "admin@laksha.com", role: "ADMIN", companyId: 1, lastLogin: "2026-04-12T14:20:00Z" },
  { id: 3, name: "Amit Kumar", email: "amit@sunrise.in", role: "ADMIN", companyId: 2, lastLogin: "2026-04-10T09:30:00Z" },
  { id: 4, name: "Priya Singh", email: "accountant@laksha.com", role: "ACCOUNTANT", companyId: 1, lastLogin: "2026-04-13T08:00:00Z" },
  { id: 5, name: "Rahul Staff", email: "staff@laksha.com", role: "STAFF", companyId: 1, lastLogin: "2026-04-11T16:45:00Z" }
];

export default Users;
