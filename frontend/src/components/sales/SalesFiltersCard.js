import React from 'react';
import { Card, Input, Select, Button } from '../../components/common';
import { SearchableSelect } from '../../components/forms';

const SalesFiltersCard = ({
  search,
  onSearchChange,
  customerOptions,
  customerValue,
  onCustomerChange,
  leftExtra,
  rightExtra,
  onRefresh,
  onClear,
}) => {
  return (
    <Card className="p-4">
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Input placeholder="Search sales..." value={search} onChange={onSearchChange} />
        <SearchableSelect
          options={customerOptions}
          value={customerValue}
          onChange={onCustomerChange}
          placeholder="All Buyers"
          searchable
        />
        {leftExtra}
        {rightExtra}
        <div className="flex gap-2">
          <Button onClick={onRefresh}>Refresh</Button>
          <Button variant="outline" onClick={onClear}>Clear</Button>
        </div>
      </div>
    </Card>
  );
};

export default SalesFiltersCard;



