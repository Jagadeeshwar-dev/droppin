import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  ArrowRight,
  TrendingDown,
  ShieldCheck,
  Sparkles,
  Scale,
  Calculator,
  Zap,
  CheckCircle2,
} from 'lucide-react';
import { formatCurrency, getProductPricing } from '../data/products';
import { useApp } from '../context/AppContext';
import CategoryCard from '../components/CategoryCard';
import ProductCard from '../components/ProductCard';
import DealCard from '../components/DealCard';
import DemoBanner from '../components/DemoBanner';
import { createProductPlaceholder } from '../assets/productPlaceholder';

export default function HomePage() {
  const [heroSearch, setHeroSearch] = useState('');
  const navigate = useNavigate();
  const { categories, products, deals } = useApp();

  const trendingProducts = products.filter((p) => p.trending).slice(0, 4);
  const topDeals = deals.slice(0, 3);
  const featuredProduct =
    products.find((p) => p.id === 'aether-pro-16') || products[0];
  const featuredPricing = getProductPricing(featuredProduct);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const q = heroSearch.trim();
    navigate(q ? `/products?search=${encodeURIComponent(q)}` : '/products');
  };

  const quickSearches = ['Titanium', 'Laptop', 'Headphones', 'Sneakers', 'Air Purifier'];

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero__bg-shape hero__bg-shape--1" aria-hidden="true" />
        <div className="hero__bg-shape hero__bg-shape--2" aria-hidden="true" />

        <div className="container hero__grid">
          <div className="hero__content">
            <span className="hero__eyebrow">
              <Sparkles size={14} />
              Compare Smarter. Save Bigger.
            </span>

            <h1 className="hero__title">
              Find the lowest price across top stores in{' '}
              <span className="text-gradient">seconds.</span>
            </h1>

            <p className="hero__subtitle">
              Droppin brings together sample retailer prices, curated discount codes, and cashback
              estimates in one clean dashboard—so you never overpay again.
            </p>

            <form className="hero__search" onSubmit={handleHeroSearch} role="search">
              <Search size={20} className="hero__search-icon" />
              <input
                type="search"
                value={heroSearch}
                onChange={(e) => setHeroSearch(e.target.value)}
                placeholder="Search smartphones, laptops, headphones..."
                aria-label="Search for a product to compare"
              />
              <button type="submit" className="btn btn-primary hero__search-btn">
                Compare Now
                <ArrowRight size={16} />
              </button>
            </form>

            <div className="hero__quick-tags">
              <span>Popular:</span>
              {quickSearches.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => navigate(`/products?search=${encodeURIComponent(term)}`)}
                >
                  {term}
                </button>
              ))}
            </div>

            <div className="hero__trust">
              <div>
                <CheckCircle2 size={16} />
                <span>6 Demo Categories</span>
              </div>
              <div>
                <CheckCircle2 size={16} />
                <span>Side-by-Side Store Prices</span>
              </div>
              <div>
                <CheckCircle2 size={16} />
                <span>Interactive Cashback Tool</span>
              </div>
            </div>
          </div>

          {/* Hero live-style comparison showcase card */}
          <div className="hero__showcase">
            <div className="showcase-card">
              <div className="showcase-card__head">
                <span className="showcase-card__label">Sample Price Snapshot</span>
                <span className="showcase-card__badge">Demo Data</span>
              </div>

              <div className="showcase-card__product">
                <img
                  src={featuredProduct.image}
                  alt={featuredProduct.name}
                  onError={(e) => {
                    e.currentTarget.src = createProductPlaceholder(
                      featuredProduct.name,
                      featuredProduct.categoryLabel
                    );
                  }}
                />
                <div>
                  <p className="showcase-card__cat">{featuredProduct.categoryLabel}</p>
                  <h3>{featuredProduct.name}</h3>
                  <p className="showcase-card__save">
                    <TrendingDown size={14} />
                    Save up to {formatCurrency(featuredPricing.maxSavings)} across stores
                  </p>
                </div>
              </div>

              <div className="showcase-card__stores">
                {featuredProduct.retailers
                  .slice()
                  .sort((a, b) => a.price - b.price)
                  .slice(0, 3)
                  .map((store, idx) => (
                    <div
                      key={store.id}
                      className={`showcase-store ${idx === 0 ? 'is-lowest' : ''}`}
                    >
                      <div>
                        <strong>{store.name}</strong>
                        <span>{store.cashbackPercent}% demo cashback</span>
                      </div>
                      <div className="showcase-store__price">
                        {idx === 0 && <span className="mini-tag">Lowest</span>}
                        <strong>{formatCurrency(store.price)}</strong>
                      </div>
                    </div>
                  ))}
              </div>

              <Link to={`/products/${featuredProduct.id}`} className="btn btn-navy btn-full">
                View Full Comparison
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Demo Data Notice */}
      <div className="container section-notice">
        <DemoBanner compact />
      </div>

      {/* Popular Categories */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-kicker">Browse by Category</span>
              <h2>Popular Categories</h2>
            </div>
            <Link to="/products" className="btn btn-ghost">
              View all products
              <ArrowRight size={16} />
            </Link>
          </div>

          <div className="categories-grid">
            {categories.map((cat) => (
              <CategoryCard
                key={cat.id}
                category={cat}
                count={products.filter((p) => p.category === cat.id).length}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Trending Products */}
      <section className="section section--alt">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-kicker">Most Compared</span>
              <h2>Trending Products</h2>
            </div>
            <Link to="/products" className="btn btn-outline btn-sm">
              Explore Catalog
              <ArrowRight size={15} />
            </Link>
          </div>

          <div className="products-grid">
            {trendingProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Best Deals */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-kicker">Curated Preview</span>
              <h2>Best Sample Deals</h2>
            </div>
            <Link to="/deals" className="btn btn-ghost">
              See all deals
              <ArrowRight size={16} />
            </Link>
          </div>

          <div className="deals-grid">
            {topDeals.map((deal) => (
              <DealCard key={deal.id} deal={deal} />
            ))}
          </div>
        </div>
      </section>

      {/* Cashback Promotion Banner */}
      <section className="section section--tight">
        <div className="container">
          <div className="cashback-promo">
            <div className="cashback-promo__content">
              <span className="cashback-promo__eyebrow">
                <Zap size={14} />
                Demo Cashback Rewards
              </span>
              <h2>Stack store discounts with estimated cashback up to 10%</h2>
              <p>
                Use our interactive cashback calculator to estimate how much extra you can save
                across electronics, appliances, and fashion orders before checking out.
              </p>
              <div className="cashback-promo__actions">
                <Link to="/cashback" className="btn btn-cyan">
                  <Calculator size={17} />
                  Open Cashback Calculator
                </Link>
                <Link to="/compare" className="btn btn-outline-light">
                  <Scale size={17} />
                  Compare Products
                </Link>
              </div>
            </div>

            <div className="cashback-promo__stats">
              <div className="promo-stat">
                <strong>Up to 10%</strong>
                <span>Sample fashion cashback</span>
              </div>
              <div className="promo-stat">
                <strong>4+ Stores</strong>
                <span>Compared per flagship</span>
              </div>
              <div className="promo-stat">
                <strong>Instant</strong>
                <span>Interactive estimates</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="section">
        <div className="container">
          <div className="section-header section-header--center">
            <span className="section-kicker">Simple 3-Step Workflow</span>
            <h2>How Droppin Works</h2>
          </div>

          <div className="steps-grid">
            <div className="step-card">
              <div className="step-card__num">01</div>
              <Search size={24} className="step-card__icon" />
              <h3>Search & Filter</h3>
              <p>
                Browse smartphones, laptops, headphones, smartwatches, appliances, and fashion with
                instant search and sorting.
              </p>
            </div>
            <div className="step-card">
              <div className="step-card__num">02</div>
              <Scale size={24} className="step-card__icon" />
              <h3>Compare Retailers</h3>
              <p>
                View multiple sample store prices side by side so the lowest price and highest
                savings stand out immediately.
              </p>
            </div>
            <div className="step-card">
              <div className="step-card__num">03</div>
              <ShieldCheck size={24} className="step-card__icon" />
              <h3>Track & Calculate</h3>
              <p>
                Save favorites to your LocalStorage wishlist and estimate extra cashback before
                making a purchase decision.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
