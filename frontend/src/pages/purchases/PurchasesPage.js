/**
 * Purchases Page Component
 */

import React, { useState, useEffect } from 'react';
import PurchaseList from '../../components/features/purchase/PurchaseList';
import { ConfirmModal } from '../../components/common';
import usePurchase from '../../hooks/usePurchase';

const PurchasesPage = () => {
  const { purchases, loadPurchases, deletePurchase, pagination, setPage, setPageSize } = usePurchase();
  const [loading, setLoading] = useState(false);
  const [deleteModal, setDeleteModal] = useState({
    isOpen: false,
    purchase: null,
  });

  useEffect(() => {
    const doLoad = async () => {
      setLoading(true);
      try {
        await loadPurchases(1);
      } finally {
        setLoading(false);
      }
    };
    doLoad();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleDelete = purchase => {
    setDeleteModal({ isOpen: true, purchase });
  };

  const confirmDelete = () => {
    if (deleteModal.purchase) {
      deletePurchase(deleteModal.purchase.id);
      setDeleteModal({ isOpen: false, purchase: null });
    }
  };

  const cancelDelete = () => {
    setDeleteModal({ isOpen: false, purchase: null });
  };

  return (
    <div>
      <PurchaseList
        purchases={purchases}
        loading={loading}
        onDelete={handleDelete}
        // server pagination props
        server
        page={pagination.page}
        pageSize={pagination.limit}
        total={pagination.total}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
        reload={loadPurchases}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={deleteModal.isOpen}
        onClose={cancelDelete}
        onConfirm={confirmDelete}
        title="Delete Purchase"
        message={`Are you sure you want to delete purchase ${deleteModal.purchase?.id}? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
      />
    </div>
  );
};

export default PurchasesPage;
