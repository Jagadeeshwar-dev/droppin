import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Database, Cpu } from 'lucide-react';

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__grid">
          <div className="footer__brand-col">
            <Link to="/" className="footer__brand">
              <img src="/images/droppin-mark.svg" alt="Droppin logo" />
              <span>Droppin</span>
            </Link>
            <p className="footer__tagline">Compare Smarter. Save Bigger.</p>
            <p className="footer__desc">
              A modern price comparison, deals, and cashback discovery experience crafted to help
              shoppers spot lower prices faster across popular stores.
            </p>
            <div className="footer__tech-pills">
              <span>
                <ShieldCheck size={13} /> Demo Mode
              </span>
              <span>
                <Cpu size={13} /> FastAPI Ready
              </span>
              <span>
                <Database size={13} /> PostgreSQL Ready
              </span>
            </div>
          </div>

          <div className="footer__col">
            <h4>Explore</h4>
            <ul>
              <li><Link to="/">Homepage</Link></li>
              <li><Link to="/products">All Products</Link></li>
              <li><Link to="/compare">Price Comparison</Link></li>
              <li><Link to="/deals">Sample Deals</Link></li>
              <li><Link to="/cashback">Cashback Calculator</Link></li>
            </ul>
          </div>

          <div className="footer__col">
            <h4>Categories</h4>
            <ul>
              <li><Link to="/products?category=smartphones">Smartphones</Link></li>
              <li><Link to="/products?category=laptops">Laptops</Link></li>
              <li><Link to="/products?category=headphones">Headphones</Link></li>
              <li><Link to="/products?category=smartwatches">Smartwatches</Link></li>
              <li><Link to="/products?category=home-appliances">Home Appliances</Link></li>
              <li><Link to="/products?category=fashion">Fashion</Link></li>
            </ul>
          </div>

          <div className="footer__col">
            <h4>Account</h4>
            <ul>
              <li><Link to="/wishlist">My Wishlist</Link></li>
              <li><Link to="/login">Sign In</Link></li>
              <li><Link to="/register">Create Account</Link></li>
            </ul>
            <p className="footer__mini-note">
              Wishlist and login sessions currently use browser LocalStorage for demonstration.
            </p>
          </div>
        </div>

        <div className="footer__bottom">
          <p>© {year} Droppin. All rights reserved.</p>
          <p className="footer__disclaimer">
            Demonstration project notice: Sample prices, discounts, and cashback rates are not live
            retailer offers.
          </p>
        </div>
      </div>
    </footer>
  );
}
