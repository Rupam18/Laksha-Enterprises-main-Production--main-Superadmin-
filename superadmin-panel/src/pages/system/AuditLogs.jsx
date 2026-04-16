import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ShieldAlert, User, Code, Calendar, ChevronRight, Eye } from 'lucide-react';
import LogsTable from '../../components/system/LogsTable';
import JsonModal from '../../components/system/JsonModal';

const AuditLogs = () => {
  const [logs, setLogs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedJson, setSelectedJson] = useState(null);

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    setIsLoading(true);
    try {
      const response = await axios.get('http://localhost:8080/api/superadmin/logs/audit', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setLogs(response.data);
    } catch (error) {
      console.error('Error fetching audit logs:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const columns = [
    { label: 'User', key: 'username' },
    { label: 'Action', key: 'action' },
    { label: 'Entity', key: 'entity_name' },
    { label: 'Changes', key: 'changes' },
    { label: 'Time', key: 'timestamp' }
  ];

  const filteredLogs = logs.filter(log => 
    (log.username || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (log.entity_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (log.action || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const parseJson = (str) => {
    try {
      return JSON.parse(str);
    } catch (e) {
      return str;
    }
  };

  const renderRow = (log, index) => (
    <tr key={index} className="hover:bg-slate-50 transition-colors group">
      <td className="px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-500 font-bold text-xs">
            {(log.username || 'A').charAt(0)}
          </div>
          <span className="text-sm font-semibold text-slate-700">{log.username}</span>
        </div>
      </td>
      <td className="px-6 py-4">
        <span className={`px-2 py-1 rounded-lg text-[10px] font-black tracking-widest uppercase border ${
          log.action === 'UPDATE' ? 'bg-amber-50 text-amber-600 border-amber-100' :
          log.action === 'DELETE' ? 'bg-rose-50 text-rose-600 border-rose-100' :
          'bg-emerald-50 text-emerald-600 border-emerald-100'
        }`}>
          {log.action}
        </span>
      </td>
      <td className="px-6 py-4">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-slate-200"></div>
          <span className="text-sm font-medium text-slate-600">{log.entity_name}</span>
        </div>
      </td>
      <td className="px-6 py-4">
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setSelectedJson({ title: 'New Values', data: parseJson(log.new_values) })}
            className="flex items-center gap-1 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg text-[10px] font-bold transition-all"
          >
            <Eye className="w-3 h-3" />
            View State
          </button>
          {log.old_values && (
             <button 
                onClick={() => setSelectedJson({ title: 'Diff Analysis', data: { before: parseJson(log.old_values), after: parseJson(log.new_values) } })}
                className="flex items-center gap-1 px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-lg text-[10px] font-bold transition-all"
              >
                <Code className="w-3 h-3" />
                View Diff
              </button>
          )}
        </div>
      </td>
      <td className="px-6 py-4 text-xs text-slate-400 font-mono">
        {new Date(log.timestamp).toLocaleString()}
      </td>
    </tr>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-slate-800 flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
              <ShieldAlert className="w-6 h-6" />
            </div>
            Audit Trails
          </h1>
          <p className="text-slate-500 mt-1">Immutable record of all data modifications and security events.</p>
        </div>
        <button 
          onClick={fetchLogs}
          className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-50 transition-all shadow-sm"
        >
          Reload Trails
        </button>
      </div>

      <LogsTable 
        columns={columns}
        data={filteredLogs}
        isLoading={isLoading}
        onSearch={setSearchTerm}
        renderRow={renderRow}
      />

      <JsonModal 
        isOpen={!!selectedJson}
        onClose={() => setSelectedJson(null)}
        title={selectedJson?.title}
        data={selectedJson?.data}
      />
    </div>
  );
};

export default AuditLogs;
