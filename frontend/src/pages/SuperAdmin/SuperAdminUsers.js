import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FiSearch, FiFilter, FiShield, FiUser, FiActivity, FiMoreHorizontal } from 'react-icons/fi';

const SuperAdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await axios.get('/api/superadmin/users');
        setUsers(response.data);
      } catch (error) {
        console.error('Error fetching users:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  const filteredUsers = users.filter(user => 
    user.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.username.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-8 space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-secondary-900">User <span className="text-indigo-600">Accounts</span></h1>
          <p className="text-secondary-500 font-medium">Global user management across all tenant organizations.</p>
        </div>
        <div className="flex gap-4">
          <div className="relative">
            <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-secondary-400" />
            <input 
              type="text" 
              placeholder="Search users..." 
              className="pl-11 pr-4 py-3 bg-white border border-secondary-200 rounded-2xl w-full md:w-80 focus:ring-2 ring-indigo-500 outline-none transition-all shadow-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full py-12 text-center text-secondary-500 font-medium italic">Loading users...</div>
        ) : filteredUsers.length === 0 ? (
          <div className="col-span-full py-12 text-center text-secondary-500">No users found.</div>
        ) : filteredUsers.map((user) => (
          <div key={user.id} className="group bg-white/80 backdrop-blur-lg border border-white/20 rounded-3xl p-6 shadow-xl hover:shadow-2xl transition-all duration-300">
            <div className="flex items-start justify-between mb-6">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-secondary-100 to-secondary-50 flex items-center justify-center text-secondary-600 font-black text-2xl shadow-inner border border-secondary-200/50">
                  {user.fullName.charAt(0)}
                </div>
                <div>
                  <h3 className="font-bold text-lg text-secondary-900 leading-tight">{user.fullName}</h3>
                  <p className="text-secondary-500 text-sm font-medium">@{user.username}</p>
                </div>
              </div>
              <div className={`p-2.5 rounded-xl ${user.role === 'SUPER_ADMIN' ? 'bg-amber-100 text-amber-700' : 'bg-indigo-50 text-indigo-700'} shadow-sm`}>
                {user.role === 'SUPER_ADMIN' ? <FiShield size={20} /> : <FiUser size={20} />}
              </div>
            </div>

            <div className="space-y-3 mb-6">
              <div className="flex items-center gap-2 text-secondary-600 text-sm">
                <span className="w-5 flex justify-center text-secondary-400">@</span>
                <span className="truncate font-medium">{user.email || 'No email provided'}</span>
              </div>
              <div className="flex items-center gap-2 text-secondary-600 text-sm">
                <FiActivity className="w-5 text-secondary-400" />
                <span className="font-medium">Company ID: <span className="text-secondary-900 font-bold">{user.companyId || 'N/A (Global)'}</span></span>
              </div>
            </div>

            <div className="pt-6 border-t border-secondary-100 flex items-center justify-between">
              <div className={`flex items-center gap-1.5 font-black text-[10px] tracking-widest px-2.5 py-1 rounded-lg ${user.role === 'SUPER_ADMIN' ? 'bg-amber-600 text-white' : 'bg-secondary-900 text-white'}`}>
                {user.role}
              </div>
              <div className="flex gap-2">
                 <button className="px-4 py-2 bg-secondary-100 text-secondary-700 rounded-xl text-sm font-bold hover:bg-secondary-200 transition-colors">
                  Details
                </button>
                <button className="p-2 bg-secondary-50 text-secondary-400 rounded-xl hover:text-indigo-600 transition-colors">
                  <FiMoreHorizontal />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SuperAdminUsers;
