import React from 'react';
import { useIsMobile, getResponsiveTableClasses } from '../../utils/responsive';
import { TableLoader } from './LoadingSpinner';

/**
 * Responsive Table Component
 * Automatically adapts between table and card layout based on screen size
 */
const ResponsiveTable = ({
  columns = [],
  data = [],
  loading = false,
  emptyMessage = 'No data available',
  onRowClick = null,
  className = '',
  mobileCardRenderer = null,
}) => {
  const isMobile = useIsMobile();
  const tableClasses = getResponsiveTableClasses();

  // Default mobile card renderer
  const defaultMobileCardRenderer = (item, index) => (
    <div
      key={index}
      className={`${tableClasses.row} ${onRowClick ? 'cursor-pointer hover:bg-gray-50' : ''}`}
      onClick={() => onRowClick && onRowClick(item)}
    >
      {columns.map(column => (
        <div key={column.key} className={tableClasses.cell}>
          <span className={tableClasses.mobileLabel}>{column.label}:</span>
          <span className="text-gray-900">
            {column.render
              ? column.render(item[column.key], item)
              : item[column.key]}
          </span>
        </div>
      ))}
    </div>
  );

  if (loading) {
    return (
      <div className={`${tableClasses.container} ${className}`}>
        {isMobile ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="bg-white rounded-lg shadow p-4 animate-pulse"
              >
                <div className="space-y-3">
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                  <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <table className={tableClasses.table}>
            <thead className={tableClasses.header}>
              <tr>
                {columns.map(column => (
                  <th
                    key={column.key}
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    {column.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td colSpan={columns.length} className="px-6 py-4">
                  <TableLoader rows={5} columns={columns.length} />
                </td>
              </tr>
            </tbody>
          </table>
        )}
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className={`${tableClasses.container} ${className}`}>
        <div className="text-center py-12">
          <svg
            className="mx-auto h-12 w-12 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 12h6m-6-4h6m2 5.291A7.962 7.962 0 0112 15c-2.34 0-4.47-.881-6.08-2.33"
            />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-gray-900">No data</h3>
          <p className="mt-1 text-sm text-gray-500">{emptyMessage}</p>
        </div>
      </div>
    );
  }

  // Mobile card layout
  if (isMobile) {
    return (
      <div className={`${tableClasses.container} ${className}`}>
        <div className="space-y-4">
          {data.map((item, index) =>
            mobileCardRenderer
              ? mobileCardRenderer(item, index)
              : defaultMobileCardRenderer(item, index)
          )}
        </div>
      </div>
    );
  }

  // Desktop table layout
  return (
    <div className={`${tableClasses.container} ${className}`}>
      <table className={tableClasses.table}>
        <thead className={tableClasses.header}>
          <tr>
            {columns.map(column => (
              <th
                key={column.key}
                className={`px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider ${
                  column.sortable ? 'cursor-pointer hover:bg-gray-100' : ''
                }`}
              >
                <div className="flex items-center space-x-1">
                  <span>{column.label}</span>
                  {column.sortable && (
                    <svg
                      className="w-4 h-4 text-gray-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4"
                      />
                    </svg>
                  )}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className={tableClasses.body}>
          {data.map((item, index) => (
            <tr
              key={index}
              className={`${onRowClick ? 'cursor-pointer hover:bg-gray-50' : ''} transition-colors`}
              onClick={() => onRowClick && onRowClick(item)}
            >
              {columns.map(column => (
                <td
                  key={column.key}
                  className={`${tableClasses.cell} ${column.className || ''}`}
                >
                  {column.render
                    ? column.render(item[column.key], item)
                    : item[column.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ResponsiveTable;
