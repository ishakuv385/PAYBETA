import React from 'react';
import { PageHeader } from '../components/layout/PageHeader';
import { CheckoutPreview } from '../components/checkout/CheckoutPreview';

export const CheckoutPage: React.FC = () => {
  return (
    <div className="space-y-5">
      <PageHeader
        title="Hosted Checkout & Payment Links"
        subtitle="Preview your customer checkout experience across card, NIP bank transfer, and USSD, and copy shareable payment links"
      />
      <CheckoutPreview />
    </div>
  );
};
