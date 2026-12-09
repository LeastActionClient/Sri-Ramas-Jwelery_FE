import React from 'react';
import { BannerManagementPanel } from '@/components/admin/BannerManagementPanel';

export const HomepageCmsPage: React.FC = () => {
  return (
    <BannerManagementPanel
      title="Banner Management"
      subtitle="Manage your homepage banners."
    />
  );
};
