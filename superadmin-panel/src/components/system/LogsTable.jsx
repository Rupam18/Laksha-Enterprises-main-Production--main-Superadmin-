import React from 'react';
import { Search, Filter, ArrowUpDown } from 'lucide-react';

const LogsTable = ({ 
  columns, 
  data, 
  isLoading, 
  searchPlaceholder = "Search logs...",
  onSearch,
  filters = [],
  onFilterChange,
  renderRow
}) => {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden flex flex-col h-full animate-fade-in text-slate-800">
      {/* Table Header / Toolbar */}
      <div className="p-4 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-50/50">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder={searchPlaceholder}
            className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 outline-none transition-all"
            onChange={(e) => onSearch && onSearch(e.target.value)}
          />
        </div>
        
        <div className="flex items-center gap-2">
          {filters.map((filter, index) => (
            <select
              key={index}
              className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-600 outline-none focus:ring-2 focus:ring-amber-500/20"
              onChange={(e) => onFilterChange && onFilterChange(filter.key, e.target.value)}
            >
              <option value="">{filter.label}</option>
              {filter.options.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          ))}
          <button className="p-2 text-slate-400 hover:text-amber-500 hover:bg-amber-50 rounded-lg transition-all">
            <Filter className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Table Content */}
      <div className="flex-1 overflow-auto custom-scrollbar">
        <table className="w-full text-left border-collapse">
          <thead className="sticky top-0 bg-slate-50 z-10">
            <tr>
              {columns.map((col, idx) => (
                <th key={idx} className="px-6 py-4 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  <div className="flex items-center gap-2 cursor-pointer hover:text-slate-800 transition-colors group">
                    {col.label}
                    {col.sortable && <ArrowUpDown className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading ? (
              [1, 2, 3, 4, 5].map((i) => (
                <tr key={i} className="animate-pulse">
                  {columns.map((_, idx) => (
                    <td key={idx} className="px-6 py-4">
                      <div className="h-4 bg-slate-100 rounded opacity-50"></div>
                    </td>
                  ))}
                </tr>
              ))
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-6 py-12 text-center text-slate-400">
                  <div className="flex flex-col items-center gap-2">
                    <span className="text-3xl">🏜️</span>
                    <p className="text-sm font-medium">No logs found</p>
                  </div>
                </td>
              </tr>
            ) : (
              data.map((row, idx) => renderRow(row, idx))
            )}
          </tbody>
        </table>
      </div>

      {/* Table Footer / Pagination Placeholder */}
      <div className="p-4 border-t border-slate-100 bg-white flex items-center justify-between">
        <p className="text-xs text-slate-500">
          Showing <span className="font-bold text-slate-700">{data.length}</span> entries
        </p>
        <div className="flex gap-1">
          <button className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-bold text-slate-400 cursor-not-allowed">Previous</button>
          <button className="px-3 py-1.5 bg-amber-500 text-white rounded-lg text-xs font-bold shadow-lg shadow-amber-500/20">1</button>
          <button className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-bold text-slate-400 cursor-not-allowed">Next</button>
        </div>
      </div>
    </div>
  );
};

export default LogsTable;
