import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Terminal, Globe, Zap, Clock, AlertCircle } from 'lucide-react';
import LogsTable from '../../components/system/LogsTable';

const ApiLogs = () => {
  const [logs, setLogs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    setIsLoading(true);
    try {
      const response = await axios.get('http://localhost:8080/api/superadmin/logs/api', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setLogs(response.data);
    } catch (error) {
      console.error('Error fetching API logs:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const columns = [
    { label: 'Endpoint', key: 'endpoint' },
    { label: 'Method', key: 'method' },
    { label: 'Status', key: 'status_code' },
    { label: 'Latency', key: 'response_time' },
    { label: 'Timestamp', key: 'created_at' }
  ];

  const filteredLogs = logs.filter(log => 
    (log.endpoint || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (log.method || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (code) => {
    if (code >= 200 && code < 300) return 'text-emerald-500 bg-emerald-50 border-emerald-100';
    if (code >= 400) return 'text-rose-500 bg-rose-50 border-rose-100';
    return 'text-amber-500 bg-amber-50 border-amber-100';
  };

  const renderRow = (log, index) => (
    <tr key={index} className="hover:bg-slate-50 transition-colors group">
      <td className="px-6 py-4">
        <div className="flex items-center gap-2">
          <Globe className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-sm font-mono font-medium text-slate-700 truncate max-w-xs">{log.endpoint}</span>
        </div>
      </td>
      <td className="px-6 py-4">
        <span className={`px-2 py-0.5 rounded text-[10px] font-black border ${
          log.method === 'GET' ? 'text-blue-600 bg-blue-50 border-blue-100' :
          log.method === 'POST' ? 'text-emerald-600 bg-emerald-50 border-emerald-100' :
          'text-violet-600 bg-violet-50 border-violet-100'
        }`}>
          {log.method}
        </span>
      </td>
      <td className="px-6 py-4">
        <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-bold ${getStatusColor(log.status_code)}`}>
          {log.status_code >= 400 && <AlertCircle className="w-3 h-3" />}
          {log.status_code}
        </div>
      </td>
      <td className="px-6 py-4">
        <div className="flex items-center gap-2">
          <div className="flex-1 h-1.5 w-12 bg-slate-100 rounded-full overflow-hidden">
             <div 
               className={`h-full rounded-full ${log.response_time > 1000 ? 'bg-rose-500' : log.response_time > 500 ? 'bg-amber-500' : 'bg-emerald-500'}`}
               style={{ width: `${Math.min(100, log.response_time / 20)}%` }}
             ></div>
          </div>
          <span className={`text-xs font-bold ${log.response_time > 1000 ? 'text-rose-600' : 'text-slate-600'}`}>
            {log.response_time}ms
          </span>
          {log.response_time > 1000 && <Zap className="w-3 h-3 text-amber-500 fill-amber-500 animate-pulse" />}
        </div>
      </td>
      <td className="px-6 py-4">
        <div className="flex items-center gap-2 text-slate-400">
          <Clock className="w-3.5 h-3.5" />
          <span className="text-xs font-medium">{new Date(log.created_at).toLocaleString()}</span>
        </div>
      </td>
    </tr>
  );

  return (
    <div className="space-y-6 text-slate-800">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-slate-800 flex items-center gap-3">
            <div className="w-10 h-10 bg-slate-800 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-slate-900/20">
              <Terminal className="w-6 h-6" />
            </div>
            API Traffic Logs
          </h1>
          <p className="text-slate-500 mt-1">Real-time monitoring of API performance and health metrics.</p>
        </div>
        <button 
          onClick={fetchLogs}
          className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-50 transition-all shadow-sm"
        >
          Force Sync
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         <StatsCard title="Total Calls (1h)" value={logs.length} icon={<Globe className="w-5 h-5" />} color="indigo" />
         <StatsCard title="Avg Latency" value={`${Math.round(logs.reduce((acc, curr) => acc + curr.response_time, 0) / (logs.length || 1))}ms`} icon={<Zap className="w-5 h-5" />} color="amber" />
         <StatsCard title="Error Rate" value={`${Math.round((logs.filter(l => l.status_code >= 400).length / (logs.length || 1)) * 100)}%`} icon={<AlertCircle className="w-5 h-5" />} color="rose" />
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

const StatsCard = ({ title, value, icon, color }) => {
  const colors = {
    indigo: 'bg-indigo-50 text-indigo-600',
    amber: 'bg-amber-50 text-amber-600',
    rose: 'bg-rose-50 text-rose-600'
  };
  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4 animate-fade-in transition-all hover:scale-[1.02]">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${colors[color]}`}>
        {icon}
      </div>
      <div>
        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{title}</p>
        <p className="text-2xl font-black text-slate-800">{value}</p>
      </div>
    </div>
  );
};

export default ApiLogs;
