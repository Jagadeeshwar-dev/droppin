import React, { useMemo, useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { getProductPricing } from '../data/products';
import { useApp } from '../context/AppContext';
import ProductCard from '../components/ProductCard';
import DemoBanner from '../components/DemoBanner';

export default function ProductsPage() {
  const { categories, products } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || 'all';
  const initialSearch = searchParams.get('search') || '';

  const [category, setCategory] = useState(initialCategory);
  const [search, setSearch] = useState(initialSearch);
  const [sortBy, setSortBy] = useState('featured');
  const [minCashback, setMinCashback] = useState(0);

  useEffect(() => {
    setCategory(searchParams.get('category') || 'all');
    setSearch(searchParams.get('search') || '');
  }, [searchParams]);

  const updateParams = (nextCategory, nextSearch) => {
    const params = {};
    if (nextCategory && nextCategory !== 'all') params.category = nextCategory;
    if (nextSearch && nextSearch.trim()) params.search = nextSearch.trim();
    setSearchParams(params);
  };

  const handleCategoryChange = (catId) => {
    setCategory(catId);
    updateParams(catId, search);
  };

  const handleSearchChange = (value) => {
    setSearch(value);
    updateParams(category, value);
  };

  const resetFilters = () => {
    setCategory('all');
    setSearch('');
    setSortBy('featured');
    setMinCashback(0);
    setSearchParams({});
  };

  const filteredProducts = useMemo(() => {
    let list = [...products];

    if (category !== 'all') {
      list = list.filter((p) => p.category === category);
    }

    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.categoryLabel.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }

    if (minCashback > 0) {
      list = list.filter(
        (p) => getProductPricing(p).bestCashbackOffer.cashbackPercent >= minCashback
      );
    }

    switch (sortBy) {
      case 'price-asc':
        list.sort(
          (a, b) => getProductPricing(a).lowestOffer.price - getProductPricing(b).lowestOffer.price
        );
        break;
      case 'price-desc':
        list.sort(
          (a, b) => getProductPricing(b).lowestOffer.price - getProductPricing(a).lowestOffer.price
        );
        break;
      case 'discount':
        list.sort(
          (a, b) =>
            getProductPricing(b).lowestOffer.discountPercent -
            getProductPricing(a).lowestOffer.discountPercent
        );
        break;
      case 'cashback':
        list.sort(
          (a, b) =>
            getProductPricing(b).bestCashbackOffer.cashbackPercent -
            getProductPricing(a).bestCashbackOffer.cashbackPercent
        );
        break;
      case 'rating':
        list.sort((a, b) => b.rating - a.rating);
        break;
      default:
        break;
    }

    return list;
  }, [products, category, search, sortBy, minCashback]);

  const activeFilterCount =
    (category !== 'all' ? 1 : 0) + (search.trim() ? 1 : 0) + (minCashback > 0 ? 1 : 0);

  return (
    <div className="page">
      <div className="page-hero">
        <div className="container">
          <span className="section-kicker">Product Catalog</span>
          <h1>Compare Products Across Stores</h1>
          <p>
            Search, filter by category, and sort sample products by lowest price, discount, rating,
            or demo cashback rate.
          </p>
        </div>
      </div>

      <div className="container page-body">
        <DemoBanner compact />

        {/* Toolbar */}
        <div className="catalog-toolbar">
          <div className="catalog-search">
            <Search size={18} />
            <input
              type="search"
              value={search}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search by product name, brand, or category..."
              aria-label="Filter products by keyword"
            />
            {search && (
              <button
                type="button"
                className="clear-input-btn"
                onClick={() => handleSearchChange('')}
                aria-label="Clear search"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <div className="catalog-controls">
            <label className="select-wrap">
              <SlidersHorizontal size={15} />
              <select
                value={minCashback}
                onChange={(e) => setMinCashback(Number(e.target.value))}
                aria-label="Minimum cashback filter"
              >
                <option value={0}>Any Cashback</option>
                <option value={4}>4%+ Cashback</option>
                <option value={5}>5%+ Cashback</option>
                <option value={7}>7%+ Cashback</option>
              </select>
            </label>

            <label className="select-wrap">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort products"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="discount">Biggest Discount</option>
                <option value="cashback">Highest Cashback</option>
                <option value="rating">Highest Rated</option>
              </select>
            </label>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="filter-pills" role="tablist" aria-label="Filter by category">
          <button
            type="button"
            className={`filter-pill ${category === 'all' ? 'is-active' : ''}`}
            onClick={() => handleCategoryChange('all')}
          >
            All ({products.length})
          </button>
          {categories.map((cat) => {
            const count = products.filter((p) => p.category === cat.id).length;
            return (
              <button
                key={cat.id}
                type="button"
                className={`filter-pill ${category === cat.id ? 'is-active' : ''}`}
                onClick={() => handleCategoryChange(cat.id)}
              >
                {cat.name} ({count})
              </button>
            );
          })}
        </div>

        <div className="results-bar">
          <p>
            Showing <strong>{filteredProducts.length}</strong> sample{' '}
            {filteredProducts.length === 1 ? 'product' : 'products'}
          </p>
          {activeFilterCount > 0 && (
            <button type="button" className="btn-link-accent" onClick={resetFilters}>
              Reset filters
            </button>
          )}
        </div>

        {filteredProducts.length > 0 ? (
          <div className="products-grid">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <Search size={36} />
            <h3>No matching sample products found</h3>
            <p>Try clearing your search term or selecting a different category filter.</p>
            <button type="button" className="btn btn-primary" onClick={resetFilters}>
              Show All Products
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
