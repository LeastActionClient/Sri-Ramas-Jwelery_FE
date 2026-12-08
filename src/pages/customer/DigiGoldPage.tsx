import React from 'react';
import { DigiMetalShowcase } from '@/components/customer/DigiMetalShowcase';
import { AppPromotionSection } from '@/components/customer/AppPromotionSection';
import { SEO } from '@/components/common/SEO';

export const DigiGoldPage: React.FC = () => {
  return (
    <>
      <SEO
        title="DigiGold — Save in 22K Gold | Sri Ramas Jewellery"
        description="Begin your 22K (916) gold savings journey with flexible amounts, live 1 Pound (8g) reference rates, and showroom physical conversion at Sri Ramas Jewellery."
        canonical="https://sriramasjewellery.com/digigold"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'DigiGold', path: '/digigold' }
        ]}
      />
      <DigiMetalShowcase metal="GOLD" />
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 pb-10">
        <AppPromotionSection variant="featured" context="digigold" />
      </div>
    </>
  );
};
