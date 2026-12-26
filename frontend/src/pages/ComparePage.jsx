import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Scale,
  Plus,
  X,
  Sparkles,
  TrendingDown,
  Trophy,
  ArrowRight,
  Star,
} from 'lucide-react';
import { formatCurrency, getProductPricing } from '../data/products';
import { useApp } from '../context/AppContext';
import DemoBanner from '../components/DemoBanner';
import { createProductPlaceholder } from '../assets/productPlaceholder';

export default function ComparePage() {
  const { products, compareProducts, toggleCompare, removeFromCompare, clearCompare } = useApp();
  const [selectedRetailerProductId, setSelectedRetailerProductId] = useState(
    products[0]?.id || ''
  );

  const focusedProduct =
    products.find((p) => p.id === selectedRetailerProductId) || products[0];
  if (!focusedProduct) return null;
  const focusedPricing = getProductPricing(focusedProduct);

  const availableToAdd = products.filter(
    (p) => !compareProducts.some((c) => c.id === p.id)
  );

  const lowestAmongCompared =
    compareProducts.length > 0
      ? Math.min(...compareProducts.map((p) => getProductPricing(p).lowestOffer.price))
      : null;

  return (
    <div className="page">
      <div className="page-hero">
        <div className="container">
          <span className="section-kicker">Price Comparison Engine</span>
          <h1>Compare Smarter, Store by Store</h1>
          <p>
            Compare up to 3 products side by side and inspect retailer-by-retailer pricing with the
            lowest sample price automatically highlighted.
          </p>
        </div>
      </div>

      <div className="container page-body">
        <DemoBanner compact />

        {/* Section 1: Single Product Retailer Matrix */}
        <section className="compare-block">
          <div className="section-header">
            <div>
              <span className="section-kicker">Retailer Price Check</span>
              <h2>Lowest Price Across Retailers</h2>
            </div>

            <label className="select-wrap select-wrap--wide">
              <select
                value={selectedRetailerProductId}
                onChange={(e) => setSelectedRetailerProductId(e.target.value)}
                aria-label="Choose a product to compare across retailers"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="retailer-compare-shell">
            <div className="retailer-compare-product">
              <img
                src={focusedProduct.image}
                alt={focusedProduct.name}
                onError={(e) => {
                  e.currentTarget.src = createProductPlaceholder(
                    focusedProduct.name,
                    focusedProduct.categoryLabel
                  );
                }}
              />
              <div>
                <span className="product-card__category">{focusedProduct.categoryLabel}</span>
                <h3>{focusedProduct.name}</h3>
                <p>
                  <TrendingDown size={15} />
                  Price spread: save{' '}
                  <strong>{formatCurrency(focusedPricing.maxSavings)}</strong> by picking{' '}
                  <strong>{focusedPricing.lowestOffer.name}</strong>
                </p>
                <Link to={`/products/${focusedProduct.id}`} className="btn-link-accent">
                  View Product Details <ArrowRight size={14} />
                </Link>
              </div>
            </div>

            <div className="retailer-cards-grid">
              {focusedPricing.effectiveOffers
                .slice()
                .sort((a, b) => a.price - b.price)
                .map((store, idx) => {
                  const isLowest = idx === 0;
                  const diffFromLowest = store.price - focusedPricing.lowestOffer.price;
                  return (
                    <div
                      key={store.id}
                      className={`retailer-card ${isLowest ? 'is-lowest' : ''}`}
                    >
                      {isLowest && (
                        <span className="retailer-card__winner">
                          <Trophy size={13} />
                          Lowest Sample Price
                        </span>
                      )}
                      <h4>{store.name}</h4>
                      <div className="retailer-card__price">{formatCurrency(store.price)}</div>
                      <p className="retailer-card__diff">
                        {isLowest
                          ? `-${store.discountPercent}% off MRP`
                          : `+${formatCurrency(diffFromLowest)} vs lowest`}
                      </p>
                      <div className="retailer-card__cashback">
                        <Sparkles size={13} />
                        {store.cashbackPercent}% cashback ({formatCurrency(store.cashbackAmount)})
                      </div>
                      <div className="retailer-card__effective">
                        Net effective: <strong>{formatCurrency(store.effectivePrice)}</strong>
                      </div>
                      <div className="retailer-card__shipping">
                        {store.shipping} • {store.delivery}
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        </section>

        {/* Section 2: Side-by-Side Product Comparison */}
        <section className="compare-block">
          <div className="section-header">
            <div>
              <span className="section-kicker">Up to 3 Items</span>
              <h2>Side-by-Side Product Comparison</h2>
            </div>

            <div className="compare-header-actions">
              {compareProducts.length < 3 && availableToAdd.length > 0 && (
                <label className="select-wrap">
                  <Plus size={15} />
                  <select
                    defaultValue=""
                    onChange={(e) => {
                      if (e.target.value) {
                        toggleCompare(e.target.value);
                        e.target.value = '';
                      }
                    }}
                    aria-label="Add product to side-by-side comparison"
                  >
                    <option value="">Add product...</option>
                    {availableToAdd.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              {compareProducts.length > 0 && (
                <button type="button" className="btn btn-outline btn-sm" onClick={clearCompare}>
                  Clear All
                </button>
              )}
            </div>
          </div>

          {compareProducts.length === 0 ? (
            <div className="empty-state">
              <Scale size={36} />
              <h3>Your comparison table is empty</h3>
              <p>Select up to 3 products from the dropdown above or from the catalog page.</p>
              <Link to="/products" className="btn btn-primary">
                Browse Products
              </Link>
            </div>
          ) : (
            <div className="table-card">
              <div className="table-scroll">
                <table className="side-compare-table">
                  <thead>
                    <tr>
                      <th>Attribute</th>
                      {compareProducts.map((product) => (
                        <th key={product.id}>
                          <div className="compare-col-head">
                            <button
                              type="button"
                              className="compare-remove-btn"
                              onClick={() => removeFromCompare(product.id)}
                              aria-label={`Remove ${product.name}`}
                            >
                              <X size={14} />
                            </button>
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
                            <Link to={`/products/${product.id}`}>{product.name}</Link>
                            <span className="compare-col-cat">{product.categoryLabel}</span>
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="attr-col">Lowest Demo Price</td>
                      {compareProducts.map((p) => {
                        const pr = getProductPricing(p);
                        const isBest = pr.lowestOffer.price === lowestAmongCompared;
                        return (
                          <td key={p.id} className={isBest ? 'cell-best' : ''}>
                            <strong className="price-cell">
                              {formatCurrency(pr.lowestOffer.price)}
                            </strong>
                            {isBest && <span className="badge-lowest">Lowest</span>}
                          </td>
                        );
                      })}
                    </tr>
                    <tr>
                      <td className="attr-col">Best Store</td>
                      {compareProducts.map((p) => (
                        <td key={p.id}>
                          <strong>{getProductPricing(p).lowestOffer.name}</strong>
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="attr-col">Discount vs MRP</td>
                      {compareProducts.map((p) => (
                        <td key={p.id}>
                          <span className="detail-discount-pill">
                            -{getProductPricing(p).lowestOffer.discountPercent}%
                          </span>
                          <span className="sub-cell">MRP {formatCurrency(p.mrp)}</span>
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="attr-col">Max Cashback (Demo)</td>
                      {compareProducts.map((p) => {
                        const cb = getProductPricing(p).bestCashbackOffer;
                        return (
                          <td key={p.id}>
                            <span className="cashback-chip">
                              <Sparkles size={12} />
                              {cb.cashbackPercent}% on {cb.name}
                            </span>
                          </td>
                        );
                      })}
                    </tr>
                    <tr>
                      <td className="attr-col">Net Effective Price</td>
                      {compareProducts.map((p) => (
                        <td key={p.id}>
                          <strong>
                            {formatCurrency(getProductPricing(p).bestEffectiveOffer.effectivePrice)}
                          </strong>
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="attr-col">Rating</td>
                      {compareProducts.map((p) => (
                        <td key={p.id}>
                          <span className="inline-rating">
                            <Star size={14} fill="currentColor" />
                            {p.rating} ({p.reviewCount.toLocaleString('en-IN')})
                          </span>
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="attr-col">Colors Available</td>
                      {compareProducts.map((p) => (
                        <td key={p.id}>
                          <div className="dot-row">
                            {p.colors.map((c) => (
                              <span
                                key={c.name}
                                className="mini-color-dot"
                                style={{ backgroundColor: c.hex }}
                                title={c.name}
                              />
                            ))}
                          </div>
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="attr-col">Details</td>
                      {compareProducts.map((p) => (
                        <td key={p.id}>
                          <Link to={`/products/${p.id}`} className="btn btn-outline btn-sm">
                            View Full Specs
                          </Link>
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
