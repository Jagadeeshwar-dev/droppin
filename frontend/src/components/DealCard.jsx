import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Copy, Check, Tag, Sparkles, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function DealCard({ deal }) {
  const [copied, setCopied] = useState(false);
  const { showToast } = useApp();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(deal.code);
      setCopied(true);
      showToast(`Copied demo code "${deal.code}"`, 'success');
      setTimeout(() => setCopied(false), 1800);
    } catch {
      showToast(`Demo code: ${deal.code}`, 'info');
    }
  };

  return (
    <article className="deal-card">
      <div className="deal-card__top">
        <span className="deal-card__retailer">{deal.retailer}</span>
        <span className="deal-card__tag">
          <Sparkles size={12} />
          {deal.badge}
        </span>
      </div>

      <h3 className="deal-card__discount">{deal.discountText}</h3>
      <h4 className="deal-card__title">{deal.title}</h4>
      <p className="deal-card__desc">{deal.description}</p>

      <div className="deal-card__meta">
        <span>
          <Tag size={13} />
          {deal.categoryLabel}
        </span>
        <span className="deal-card__expiry">Demo • {deal.validUntil}</span>
      </div>

      <div className="deal-card__footer">
        <button type="button" className="coupon-btn" onClick={handleCopy}>
          <span className="coupon-btn__code">{deal.code}</span>
          <span className="coupon-btn__action">
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? 'Copied' : 'Copy'}
          </span>
        </button>
        <Link to={`/products?category=${deal.category}`} className="deal-card__link">
          Browse
          <ArrowRight size={14} />
        </Link>
      </div>
    </article>
  );
}
