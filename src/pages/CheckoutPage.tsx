import React from 'react';
import { PageHeader } from '../components/layout/PageHeader';
import { CheckoutPreview } from '../components/checkout/CheckoutPreview';

export const CheckoutPage: React.FC = () => {
  return (
    <div className="space-y-5">
      <PageHeader
        title="Unified Checkout Simulator"
        subtitle="Test customer card, NIP virtual account, and USSD flows — dispatches live intents into the orchestrator & ledger"
      />
      <CheckoutPreview />
    </div>
  );
};
