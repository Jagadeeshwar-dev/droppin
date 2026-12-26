import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Scale, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { createProductPlaceholder } from '../assets/productPlaceholder';

export default function ComparisonBar() {
  const { compareProducts, removeFromCompare, clearCompare } = useApp();

  if (compareProducts.length === 0) return null;

  return (
    <div className="compare-bar" role="region" aria-label="Selected products for comparison">
      <div className="container compare-bar__inner">
        <div className="compare-bar__left">
          <div className="compare-bar__title">
            <Scale size={18} />
            <span>Compare ({compareProducts.length}/3)</span>
          </div>
          <div className="compare-bar__items">
            {compareProducts.map((product) => (
              <div key={product.id} className="compare-bar__chip">
                <img
                  src={product.image}
                  alt={product.name}
                  onError={(e) => {
                    e.currentTarget.src = createProductPlaceholder(product.name, product.categoryLabel);
                  }}
                />
                <span>{product.name.split(' ').slice(0, 3).join(' ')}</span>
                <button
                  type="button"
                  onClick={() => removeFromCompare(product.id)}
                  aria-label={`Remove ${product.name} from compare`}
                >
                  <X size={13} />
                </button>
              </div>
            ))}
          </div>
        </div>
        <div className="compare-bar__actions">
          <button type="button" className="btn-link-muted" onClick={clearCompare}>
            Clear
          </button>
          <Link to="/compare" className="btn btn-primary btn-sm">
            Compare Prices
            <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </div>
  );
}
