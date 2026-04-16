/**
 * Purchase Detail Page
 * Displays detailed view of a purchase
 */

import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import usePurchase from '../../hooks/usePurchase';
import PurchaseDetail from '../../components/features/purchase/PurchaseDetail';
import { Card, LoadingSpinner } from '../../components/common';

const PurchaseDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { loadPurchase } = usePurchase();
  const [purchase, setPurchase] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const data = await loadPurchase(id);
        setPurchase(data);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, loadPurchase]);

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card>
          <div className="flex justify-center py-10">
            <LoadingSpinner size="lg" text="Loading purchase..." />
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <PurchaseDetail
        purchase={purchase}
        loading={loading}
        onEdit={() => navigate(`/purchases/${id}/edit`)}
      />
    </div>
  );
};

export default PurchaseDetailPage;
