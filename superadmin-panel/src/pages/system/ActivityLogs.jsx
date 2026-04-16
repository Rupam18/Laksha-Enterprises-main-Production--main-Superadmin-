import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Activity, User, Shield, Clock, MapPin } from 'lucide-react';
import LogsTable from '../../components/system/LogsTable';

const ActivityLogs = () => {
  const [logs, setLogs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    setIsLoading(true);
    try {
      const response = await axios.get('http://localhost:8080/api/superadmin/logs/activity', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setLogs(response.data);
    } catch (error) {
      console.error('Error fetching activity logs:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const columns = [
    { label: 'User', key: 'full_name' },
    { label: 'Action', key: 'action' },
    { label: 'Entity', key: 'entity' },
    { label: 'Status', key: 'status' },
    { label: 'IP Address', key: 'ip_address' },
    { label: 'Time', key: 'created_at' }
  ];

  const filteredLogs = logs.filter(log => 
    (log.full_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (log.action || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const renderRow = (log, index) => (
    <tr key={index} className="hover:bg-slate-50 transition-colors group">
      <td className="px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 font-bold text-xs">
            {(log.full_name || 'U').charAt(0)}
          </div>
          <span className="text-sm font-semibold text-slate-700">{log.full_name || 'System'}</span>
        </div>
      </td>
      <td className="px-6 py-4">
        <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider border ${
          log.action === 'LOGIN' ? 'bg-indigo-50 text-indigo-600 border-indigo-100' :
          log.action === 'CREATE' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
          log.action === 'DELETE' ? 'bg-rose-50 text-rose-600 border-rose-100' :
          'bg-slate-50 text-slate-600 border-slate-100'
        }`}>
          {log.action}
        </span>
      </td>
      <td className="px-6 py-4 text-sm text-slate-500">{log.entity}</td>
      <td className="px-6 py-4">
        <div className="flex items-center gap-1.5">
          <div className={`w-1.5 h-1.5 rounded-full ${log.status === 'SUCCESS' ? 'bg-emerald-500' : 'bg-rose-500'}`}></div>
          <span className={`text-xs font-bold ${log.status === 'SUCCESS' ? 'text-emerald-600' : 'text-rose-600'}`}>
            {log.status}
          </span>
        </div>
      </td>
      <td className="px-6 py-4">
        <div className="flex items-center gap-2 text-slate-400">
          <MapPin className="w-3.5 h-3.5" />
          <span className="text-xs font-mono">{log.ip_address || '0.0.0.0'}</span>
        </div>
      </td>
      <td className="px-6 py-4">
        <div className="flex items-center gap-2 text-slate-400">
          <Clock className="w-3.5 h-3.5" />
          <span className="text-xs">{new Date(log.created_at).toLocaleString()}</span>
        </div>
      </td>
    </tr>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-slate-800 flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-500 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-amber-500/20">
              <Activity className="w-6 h-6" />
            </div>
            Activity Logs
          </h1>
          <p className="text-slate-500 mt-1">Real-time tracking of all system interactions and events.</p>
        </div>
        <button 
          onClick={fetchLogs}
          className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-50 transition-all shadow-sm"
        >
          Refresh Data
        </button>
      </div>

      <LogsTable 
        columns={columns}
        data={filteredLogs}
        isLoading={isLoading}
        onSearch={setSearchTerm}
        renderRow={renderRow}
      />
    </div>
  );
};

export default ActivityLogs;
