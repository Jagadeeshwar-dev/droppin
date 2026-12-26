import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Trash2, Scale, ArrowRight, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatCurrency, getProductPricing } from '../data/products';
import DemoBanner from '../components/DemoBanner';
import RatingStars from '../components/RatingStars';
import { createProductPlaceholder } from '../assets/productPlaceholder';

export default function WishlistPage() {
  const {
    dataSource,
    demoUser,
    wishlistProducts,
    removeFromWishlist,
    clearWishlist,
    isInCompare,
    toggleCompare,
  } = useApp();

  const totalEstimatedSavings = wishlistProducts.reduce(
    (sum, p) => sum + getProductPricing(p).maxSavings,
    0
  );

  return (
    <div className="page">
      <div className="page-hero">
        <div className="container">
          <span className="section-kicker">
            <Heart size={14} /> {dataSource === 'api' && demoUser ? 'Synced to Account' : 'Saved Locally'}
          </span>
          <h1>My Wishlist</h1>
          <p>
            {dataSource === 'api' && demoUser
              ? 'Your saved products are synced with the backend database so they stay with your account.'
              : 'Track products you love in one place. Sign in to sync with the backend database, or keep them saved locally in your browser.'}
          </p>
        </div>
      </div>

      <div className="container page-body">
        <DemoBanner compact />

        {wishlistProducts.length === 0 ? (
          <div className="empty-state">
            <Heart size={40} />
            <h3>Your wishlist is empty</h3>
            <p>
              Tap the heart icon on any product to save it here for quick comparison later.
            </p>
            <Link to="/products" className="btn btn-primary">
              Explore Products
              <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <>
            <div className="wishlist-summary">
              <div>
                <strong>{wishlistProducts.length}</strong> saved{' '}
                {wishlistProducts.length === 1 ? 'product' : 'products'} • Up to{' '}
                <strong>{formatCurrency(totalEstimatedSavings)}</strong> combined demo price spread
              </div>
              <button type="button" className="btn btn-outline btn-sm" onClick={clearWishlist}>
                <Trash2 size={14} />
                Clear Wishlist
              </button>
            </div>

            <div className="wishlist-grid">
              {wishlistProducts.map((product) => {
                const pricing = getProductPricing(product);
                const compared = isInCompare(product.id);
                return (
                  <article key={product.id} className="wishlist-card">
                    <Link to={`/products/${product.id}`} className="wishlist-card__img">
                      <img
                        src={product.image}
                        alt={product.name}
                        onError={(e) => {
                          e.currentTarget.src = createProductPlaceholder(
                            product.name,
                            product.categoryLabel
                          );
                        }}
                      />
                    </Link>

                    <div className="wishlist-card__content">
                      <div className="wishlist-card__top">
                        <span className="product-card__category">{product.categoryLabel}</span>
                        <button
                          type="button"
                          className="wishlist-remove-btn"
                          onClick={() => removeFromWishlist(product.id)}
                          aria-label={`Remove ${product.name} from wishlist`}
                        >
                          <Trash2 size={15} />
                          Remove
                        </button>
                      </div>

                      <Link to={`/products/${product.id}`} className="wishlist-card__title">
                        {product.name}
                      </Link>

                      <RatingStars rating={product.rating} reviewCount={product.reviewCount} />

                      <div className="wishlist-card__pricing">
                        <span className="product-card__price">
                          {formatCurrency(pricing.lowestOffer.price)}
                        </span>
                        <span className="product-card__mrp">{formatCurrency(product.mrp)}</span>
                        <span className="cashback-chip">
                          <Sparkles size={12} />
                          Up to {pricing.bestCashbackOffer.cashbackPercent}% cashback
                        </span>
                      </div>
                      <p className="product-card__lowest-store">
                        Lowest demo price on <strong>{pricing.lowestOffer.name}</strong>
                      </p>

                      <div className="wishlist-card__actions">
                        <Link to={`/products/${product.id}`} className="btn btn-primary btn-sm">
                          View Prices
                          <ArrowRight size={14} />
                        </Link>
                        <button
                          type="button"
                          className={`btn btn-sm ${compared ? 'btn-cyan' : 'btn-outline'}`}
                          onClick={() => toggleCompare(product.id)}
                        >
                          <Scale size={14} />
                          {compared ? 'In Compare' : 'Compare'}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
