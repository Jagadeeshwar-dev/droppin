import React from 'react';
import { Info, CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function DemoBanner({ compact = false }) {
  const { dataSource, dbEngine, apiNotice } = useApp();

  if (dataSource === 'api') {
    const dbLabel =
      dbEngine === 'postgresql'
        ? 'FastAPI + PostgreSQL'
        : 'FastAPI Backend (Local SQLite database)';

    return (
      <div className={`demo-banner ${compact ? 'demo-banner--compact' : ''}`} role="note">
        <CheckCircle2 size={compact ? 14 : 16} className="demo-banner__icon" />
        <span>
          <strong>Connected to {dbLabel}:</strong> Serving live API data with real accounts and
          wishlist storage (catalog prices, discounts, and cashback rates are sample demonstration
          data).
        </span>
      </div>
    );
  }

  return (
    <div className={`demo-banner ${compact ? 'demo-banner--compact' : ''}`} role="note">
      <Info size={compact ? 14 : 16} className="demo-banner__icon" />
      <span>
        {dataSource === 'fallback' && apiNotice ? (
          <>
            <strong>Backend Notice:</strong> {apiNotice} Showing local sample data.
          </>
        ) : (
          <>
            <strong>Demonstration Data:</strong> Prices, retailer listings, discounts, coupon codes,
            and cashback rates shown on Droppin are sample values for preview purposes—not live
            offers.
          </>
        )}
      </span>
    </div>
  );
}
