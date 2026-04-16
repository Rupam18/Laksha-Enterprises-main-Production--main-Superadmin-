/**
 * Purchase Form Page
 * Form for creating/editing purchases
 */

import React, { useEffect, useState } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import PurchaseForm from '../../components/features/purchase/PurchaseForm';
import usePurchase from '../../hooks/usePurchase';
import { mapFormToPurchaseRequest } from '../../types/purchase';
import { Card, LoadingSpinner } from '../../components/common';

const PurchaseFormPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams();
  const isEdit = Boolean(params.id && params.id !== 'new');
  const isDuplicate = !isEdit && Boolean(location.state && location.state.initialData);

  const { loadPurchase, createPurchase, updatePurchase } = usePurchase();
  const [initialData, setInitialData] = useState(null);
  const [loading, setLoading] = useState(isEdit);

  useEffect(() => {
    const init = async () => {
      if (!isEdit) return;
      setLoading(true);
      try {
        const data = await loadPurchase(params.id);
        setInitialData(data);
      } finally {
        setLoading(false);
      }
    };
    init();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isEdit, params.id]);

  const handleSubmit = async values => {
    const payload = mapFormToPurchaseRequest(values);
    try {
      if (isEdit) {
        const res = await updatePurchase(params.id, payload);
        return res;
      } else {
        const res = await createPurchase(payload);
        return res;
      }
    } catch (e) {
      // Surface errors to the form instead of silent failure
      throw e;
    }
  };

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
      <PurchaseForm
        initialData={initialData || (location.state && location.state.initialData) || null}
        loading={false}
        onSubmit={handleSubmit}
        onCancel={() => navigate('/purchases')}
        isDuplicate={isDuplicate}
      />
    </div>
  );
};

export default PurchaseFormPage;
