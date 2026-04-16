import React from 'react';
import { Card } from '../../components/common';
import Table from '../../components/common/Table';

const SalesDataTable = ({ data, columns, loading, onRowClick, selectedRows, onRowSelect }) => {
  return (
    <Card>
      <Table
        data={data}
        columns={columns}
        loading={loading}
        sortable
        pagination
        pageSize={10}
        selectable
        selectedRows={selectedRows}
        onRowSelect={onRowSelect}
        onRowClick={onRowClick}
        emptyMessage="No sales found. Create your first sale to get started."
      />
    </Card>
  );
};

export default SalesDataTable;































































