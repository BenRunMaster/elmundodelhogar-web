'use client';

import { useState, type ReactNode } from 'react';

export function ProductDetailTabs({ details, features }: { details: ReactNode; features: ReactNode }) {
  const [activeTab, setActiveTab] = useState<'info' | 'features'>('info');

  return <div className="product-detail-tabs">
    <div className="product-detail-tab-list" role="tablist" aria-label="Información del producto">
      <button id="product-info-tab" type="button" role="tab" aria-selected={activeTab === 'info'} aria-controls="product-info-panel" className={activeTab === 'info' ? 'is-active' : ''} onClick={() => setActiveTab('info')}>Información</button>
      <button id="product-features-tab" type="button" role="tab" aria-selected={activeTab === 'features'} aria-controls="product-features-panel" className={activeTab === 'features' ? 'is-active' : ''} onClick={() => setActiveTab('features')}>Características</button>
    </div>
    {activeTab === 'info'
      ? <div id="product-info-panel" className="product-detail-tab-panel" role="tabpanel" aria-labelledby="product-info-tab">{details}</div>
      : <div id="product-features-panel" className="product-detail-tab-panel" role="tabpanel" aria-labelledby="product-features-tab">{features}</div>}
  </div>;
}
