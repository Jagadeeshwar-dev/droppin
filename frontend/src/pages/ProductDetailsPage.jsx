import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ChevronRight,
  Heart,
  Scale,
  Check,
  Sparkles,
  Truck,
  Tag,
  TrendingDown,
  Calculator,
  ArrowLeft,
  Share2,
} from 'lucide-react';
import { formatCurrency, getProductPricing } from '../data/products';
import { useApp } from '../context/AppContext';
import RatingStars from '../components/RatingStars';
import ProductCard from '../components/ProductCard';
import DemoBanner from '../components/DemoBanner';
import { createProductPlaceholder } from '../assets/productPlaceholder';

export default function ProductDetailsPage() {
  const { id } = useParams();
  const {
    products,
    isInWishlist,
    toggleWishlist,
    isInCompare,
    toggleCompare,
    showToast,
  } = useApp();
  const product = products.find((p) => p.id === id);
  const [selectedColor, setSelectedColor] = useState(product?.colors?.[0]?.name || '');

  useEffect(() => {
    setSelectedColor(product?.colors?.[0]?.name || '');
  }, [product]);

  if (!product) {
    return (
      <div className="container page-body">
        <div className="empty-state">
          <h2>Product not found</h2>
          <p>We could not find that sample product in the Droppin catalog.</p>
          <Link to="/products" className="btn btn-primary">
            <ArrowLeft size={16} />
            Back to Products
          </Link>
        </div>
      </div>
    );
  }

  const pricing = getProductPricing(product);
  const wished = isInWishlist(product.id);
  const compared = isInCompare(product.id);

  const related = products
    .filter((p) => p.id !== product.id && p.category === product.category)
    .concat(products.filter((p) => p.id !== product.id && p.category !== product.category));

  const sortedRetailers = [...pricing.effectiveOffers].sort((a, b) => a.price - b.price);

  return (
    <div className="page">
      <div className="container page-body">
        {/* Breadcrumb */}
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <ChevronRight size={14} />
          <Link to="/products">Products</Link>
          <ChevronRight size={14} />
          <Link to={`/products?category=${product.category}`}>{product.categoryLabel}</Link>
          <ChevronRight size={14} />
          <span>{product.name}</span>
        </nav>

        <DemoBanner compact />

        {/* Main product overview */}
        <div className="detail-grid">
          <div className="detail-media">
            <div className="detail-image-box">
              {product.badge && <span className="detail-badge">{product.badge}</span>}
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
            </div>
            <p className="detail-media-caption">
              Preview image for demonstration listing • Color shown may differ
            </p>
          </div>

          <div className="detail-info">
            <div className="detail-meta-top">
              <span className="detail-brand">{product.brand}</span>
              <span className="detail-dot">•</span>
              <span className="detail-cat">{product.categoryLabel}</span>
            </div>

            <h1 className="detail-title">{product.name}</h1>

            <div className="detail-rating-row">
              <RatingStars rating={product.rating} reviewCount={product.reviewCount} size={16} />
              <span className="detail-stock-pill">In stock across {product.retailers.length} demo stores</span>
            </div>

            <div className="detail-price-card">
              <div>
                <span className="detail-price-label">Lowest Demo Price ({pricing.lowestOffer.name})</span>
                <div className="detail-price-values">
                  <span className="detail-price-main">
                    {formatCurrency(pricing.lowestOffer.price)}
                  </span>
                  <span className="detail-price-mrp">{formatCurrency(product.mrp)}</span>
                  <span className="detail-discount-pill">
                    {pricing.lowestOffer.discountPercent}% OFF
                  </span>
                </div>
              </div>
              <div className="detail-savings-callout">
                <TrendingDown size={18} />
                <div>
                  <strong>Save {formatCurrency(pricing.maxSavings)}</strong>
                  <span>vs highest store listing</span>
                </div>
              </div>
            </div>

            <p className="detail-description">{product.description}</p>

            {/* Color Selector */}
            <div className="detail-section">
              <div className="detail-section-label">
                Finish / Color: <strong>{selectedColor}</strong>
              </div>
              <div className="color-swatches">
                {product.colors.map((color) => (
                  <button
                    key={color.name}
                    type="button"
                    className={`color-swatch ${selectedColor === color.name ? 'is-selected' : ''}`}
                    onClick={() => setSelectedColor(color.name)}
                    aria-label={`Select color ${color.name}`}
                    title={color.name}
                  >
                    <span style={{ backgroundColor: color.hex }} />
                    {color.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Key Highlights */}
            <div className="detail-section">
              <div className="detail-section-label">Key Highlights</div>
              <ul className="highlights-list">
                {product.highlights.map((item) => (
                  <li key={item}>
                    <Check size={16} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Actions */}
            <div className="detail-actions">
              <button
                type="button"
                className={`btn btn-lg ${wished ? 'btn-navy' : 'btn-primary'}`}
                onClick={() => toggleWishlist(product.id)}
              >
                <Heart size={18} fill={wished ? 'currentColor' : 'none'} />
                {wished ? 'Saved in Wishlist' : 'Add to Wishlist'}
              </button>

              <button
                type="button"
                className={`btn btn-lg ${compared ? 'btn-cyan' : 'btn-outline'}`}
                onClick={() => toggleCompare(product.id)}
              >
                <Scale size={18} />
                {compared ? 'Added to Compare' : 'Compare Product'}
              </button>

              <Link to="/cashback" className="btn btn-ghost btn-lg">
                <Calculator size={18} />
                Estimate Cashback
              </Link>

              <button
                type="button"
                className="btn btn-ghost btn-lg"
                onClick={() => {
                  const url = window.location.href;
                  if (navigator.clipboard?.writeText) {
                    navigator.clipboard.writeText(url).then(
                      () => showToast('Product link copied!', 'success'),
                      () => showToast('Copy the URL from your browser address bar', 'info')
                    );
                  } else {
                    showToast('Copy the URL from your browser address bar', 'info');
                  }
                }}
              >
                <Share2 size={18} />
                Share
              </button>
            </div>
          </div>
        </div>

        {/* Retailer Price Comparison Table */}
        <section className="detail-compare-section">
          <div className="section-header">
            <div>
              <span className="section-kicker">Side-by-Side Demo Prices</span>
              <h2>Compare Prices Across Retailers</h2>
            </div>
            <Link to="/compare" className="btn btn-outline btn-sm">
              Open Full Comparator
            </Link>
          </div>

          <div className="table-card">
            <div className="table-scroll">
              <table className="compare-table">
                <thead>
                  <tr>
                    <th>Retailer</th>
                    <th>Sample Price</th>
                    <th>Demo Cashback</th>
                    <th>Net Effective*</th>
                    <th>Shipping & Delivery</th>
                    <th>Coupon</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedRetailers.map((store, idx) => {
                    const isLowest = idx === 0;
                    const isBestEffective = store.id === pricing.bestEffectiveOffer.id;
                    return (
                      <tr key={store.id} className={isLowest ? 'row-highlight' : ''}>
                        <td>
                          <div className="store-cell">
                            <strong>{store.name}</strong>
                            {isLowest && <span className="badge-lowest">Lowest Price</span>}
                            {!isLowest && isBestEffective && (
                              <span className="badge-effective">Best Net Value</span>
                            )}
                          </div>
                        </td>
                        <td>
                          <strong className="price-cell">{formatCurrency(store.price)}</strong>
                          <span className="sub-cell">-{store.discountPercent}% vs MRP</span>
                        </td>
                        <td>
                          <span className="cashback-chip">
                            <Sparkles size={12} />
                            {store.cashbackPercent}% ({formatCurrency(store.cashbackAmount)})
                          </span>
                        </td>
                        <td>
                          <strong>{formatCurrency(store.effectivePrice)}</strong>
                          <span className="sub-cell">after demo cashback</span>
                        </td>
                        <td>
                          <div className="shipping-cell">
                            <Truck size={14} />
                            <span>
                              {store.shipping} • {store.delivery}
                            </span>
                          </div>
                        </td>
                        <td>
                          {store.couponCode ? (
                            <button
                              type="button"
                              className="mini-coupon"
                              onClick={() => {
                                navigator.clipboard?.writeText(store.couponCode);
                                showToast(`Copied demo code "${store.couponCode}"`, 'success');
                              }}
                            >
                              <Tag size={12} />
                              {store.couponCode}
                            </button>
                          ) : (
                            <span className="muted-dash">—</span>
                          )}
                        </td>
                        <td>
                          <button
                            type="button"
                            className={`btn btn-sm ${isLowest ? 'btn-primary' : 'btn-outline'}`}
                            onClick={() =>
                              showToast(
                                `Demo preview: would redirect to ${store.name} for ${product.name}`,
                                'info'
                              )
                            }
                          >
                            Demo Offer
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="table-footnote">
              *Net Effective Price = Sample store price minus estimated demonstration cashback. Not
              a live checkout offer.
            </p>
          </div>
        </section>

        {/* Specifications */}
        <section className="detail-specs-section">
          <h2>Technical Specifications</h2>
          <div className="specs-grid">
            {Object.entries(product.specs).map(([label, value]) => (
              <div key={label} className="spec-item">
                <span>{label}</span>
                <strong>{value}</strong>
              </div>
            ))}
          </div>
        </section>

        {/* Related Products */}
        <section className="detail-related-section">
          <div className="section-header">
            <div>
              <span className="section-kicker">Keep Exploring</span>
              <h2>Related Products</h2>
            </div>
            <Link to="/products" className="btn btn-ghost">
              View All
            </Link>
          </div>
          <div className="products-grid">
            {related.slice(0, 4).map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
