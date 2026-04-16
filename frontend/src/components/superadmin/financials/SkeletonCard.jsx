import React from 'react';

export const SkeletonCard = () => (
  <div className="bg-white rounded-2xl p-6 shadow-md border border-gray-100 animate-pulse">
    <div className="flex items-start justify-between">
      <div className="flex-1">
        <div className="h-3 bg-gray-200 rounded w-24 mb-3" />
        <div className="h-7 bg-gray-200 rounded w-32 mb-2" />
        <div className="h-3 bg-gray-200 rounded w-20" />
      </div>
      <div className="w-12 h-12 bg-gray-200 rounded-xl ml-3" />
    </div>
  </div>
);

export const SkeletonChart = ({ height = 300 }) => (
  <div className="bg-white rounded-2xl p-6 shadow-md border border-gray-100 animate-pulse">
    <div className="h-4 bg-gray-200 rounded w-40 mb-6" />
    <div className={`bg-gray-100 rounded-xl`} style={{ height }} />
  </div>
);

export default SkeletonCard;
