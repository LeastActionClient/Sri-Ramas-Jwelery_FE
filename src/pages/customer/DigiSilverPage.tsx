import React from 'react';
import { DigiMetalShowcase } from '@/components/customer/DigiMetalShowcase';
import { AppPromotionSection } from '@/components/customer/AppPromotionSection';
import { SEO } from '@/components/common/SEO';

export const DigiSilverPage: React.FC = () => {
  return (
    <>
      <SEO
        title="DigiSilver — Save in Silver | Sri Ramas Jewellery"
        description="Start saving in silver at live showroom Silver Rates and redeem for pooja silverware, articles, or silver ornaments at Sri Ramas Jewellery."
        canonical="https://sriramasjewellery.com/digisilver"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'DigiSilver', path: '/digisilver' }
        ]}
      />
      <DigiMetalShowcase metal="SILVER" />
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 pb-10">
        <AppPromotionSection variant="featured" context="digisilver" />
      </div>
    </>
  );
};
