import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import DealCard from '../components/DealCard';
import DemoBanner from '../components/DemoBanner';
import { Sparkles } from 'lucide-react';

export default function DealsPage() {
  const { deals, categories } = useApp();
  const [selectedCategory, setSelectedCategory] = useState('all');

  const filteredDeals =
    selectedCategory === 'all'
      ? deals
      : deals.filter((deal) => deal.category === selectedCategory);

  return (
    <div className="page">
      <div className="page-hero">
        <div className="container">
          <span className="section-kicker">
            <Sparkles size={14} /> Sample Offers
          </span>
          <h1>Curated Discounts & Demo Coupons</h1>
          <p>
            Explore illustrative deals and copy sample coupon codes to preview how Droppin stacks
            store discounts with cashback rewards.
          </p>
        </div>
      </div>

      <div className="container page-body">
        <DemoBanner />

        <div className="filter-pills" role="tablist" aria-label="Filter deals by category">
          <button
            type="button"
            className={`filter-pill ${selectedCategory === 'all' ? 'is-active' : ''}`}
            onClick={() => setSelectedCategory('all')}
          >
            All Deals ({deals.length})
          </button>
          {categories.filter((c) => deals.some((d) => d.category === c.id)).map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`filter-pill ${selectedCategory === cat.id ? 'is-active' : ''}`}
              onClick={() => setSelectedCategory(cat.id)}
            >
              {cat.name}
            </button>
          ))}
        </div>

        <div className="deals-grid">
          {filteredDeals.map((deal) => (
            <DealCard key={deal.id} deal={deal} />
          ))}
        </div>
      </div>
    </div>
  );
}
