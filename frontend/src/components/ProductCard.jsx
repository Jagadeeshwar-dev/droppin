import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Scale, Sparkles, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatCurrency, getProductPricing } from '../data/products';
import { createProductPlaceholder } from '../assets/productPlaceholder';
import RatingStars from './RatingStars';

export default function ProductCard({ product }) {
  const { isInWishlist, toggleWishlist, isInCompare, toggleCompare } = useApp();
  const { lowestOffer, bestCashbackOffer } = getProductPricing(product);
  const wished = isInWishlist(product.id);
  const compared = isInCompare(product.id);

  return (
    <article className="product-card">
      <div className="product-card__media">
        <Link to={`/products/${product.id}`} className="product-card__img-link">
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            onError={(e) => {
              e.currentTarget.src = createProductPlaceholder(product.name, product.categoryLabel);
            }}
          />
        </Link>

        {product.badge && <span className="product-card__badge">{product.badge}</span>}

        <div className="product-card__quick-actions">
          <button
            type="button"
            className={`icon-action ${wished ? 'is-active-heart' : ''}`}
            onClick={() => toggleWishlist(product.id)}
            aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
            title={wished ? 'Remove from wishlist' : 'Save to wishlist'}
          >
            <Heart size={16} fill={wished ? 'currentColor' : 'none'} />
          </button>
          <button
            type="button"
            className={`icon-action ${compared ? 'is-active-compare' : ''}`}
            onClick={() => toggleCompare(product.id)}
            aria-label={compared ? 'Remove from comparison' : 'Add to comparison'}
            title={compared ? 'In compare list' : 'Compare prices'}
          >
            <Scale size={16} />
          </button>
        </div>

        <span className="product-card__cashback-pill">
          <Sparkles size={12} />
          Up to {bestCashbackOffer.cashbackPercent}% demo cashback
        </span>
      </div>

      <div className="product-card__body">
        <div className="product-card__meta">
          <span className="product-card__category">{product.categoryLabel}</span>
          <span className="product-card__stores">{product.retailers.length} stores</span>
        </div>

        <Link to={`/products/${product.id}`} className="product-card__title">
          {product.name}
        </Link>

        <RatingStars rating={product.rating} reviewCount={product.reviewCount} />

        <div className="product-card__pricing">
          <div className="product-card__price-row">
            <span className="product-card__price">{formatCurrency(lowestOffer.price)}</span>
            <span className="product-card__mrp">{formatCurrency(product.mrp)}</span>
            <span className="product-card__discount">-{lowestOffer.discountPercent}%</span>
          </div>
          <p className="product-card__lowest-store">
            Lowest demo price on <strong>{lowestOffer.name}</strong>
          </p>
        </div>

        <div className="product-card__footer">
          <Link to={`/products/${product.id}`} className="btn btn-outline btn-sm product-card__cta">
            View Details
            <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </article>
  );
}
