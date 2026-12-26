import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Search } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="container page-body">
      <div className="empty-state not-found">
        <span className="not-found__code">404</span>
        <h1>Page not found</h1>
        <p>The page you are looking for does not exist or may have moved.</p>
        <div className="not-found__actions">
          <Link to="/" className="btn btn-primary">
            <ArrowLeft size={16} />
            Back to Homepage
          </Link>
          <Link to="/products" className="btn btn-outline">
            <Search size={16} />
            Browse Products
          </Link>
        </div>
      </div>
    </div>
  );
}
