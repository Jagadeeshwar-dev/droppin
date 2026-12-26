import React, { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Search,
  Heart,
  Scale,
  Menu,
  X,
  User,
  LogOut,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const { wishlistIds, compareIds, demoUser, logoutDemo } = useApp();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setMenuOpen(false);
    if (trimmed) {
      navigate(`/products?search=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/products');
    }
  };

  const navItems = [
    { to: '/', label: 'Home', end: true },
    { to: '/products', label: 'Products' },
    { to: '/compare', label: 'Compare' },
    { to: '/deals', label: 'Deals' },
    { to: '/cashback', label: 'Cashback' },
  ];

  return (
    <header className={`navbar ${scrolled ? 'navbar--scrolled' : ''}`}>
      <div className="container navbar__inner">
        <Link to="/" className="navbar__brand" onClick={() => setMenuOpen(false)}>
          <img src="/images/droppin-mark.svg" alt="Droppin logo" className="navbar__logo" />
          <div className="navbar__brand-text">
            <span className="navbar__name">Droppin</span>
            <span className="navbar__tagline">Compare Smarter</span>
          </div>
        </Link>

        <nav className="navbar__links" aria-label="Primary navigation">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `navbar__link ${isActive ? 'is-active' : ''}`}
            >
              {item.label}
              {item.to === '/compare' && compareIds.length > 0 && (
                <span className="nav-dot-badge">{compareIds.length}</span>
              )}
            </NavLink>
          ))}
        </nav>

        <form className="navbar__search" onSubmit={handleSearchSubmit} role="search">
          <Search size={16} className="navbar__search-icon" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search products, brands..."
            aria-label="Search products"
          />
        </form>

        <div className="navbar__actions">
          <Link
            to="/wishlist"
            className="navbar__icon-btn"
            aria-label={`Wishlist with ${wishlistIds.length} items`}
            title="Wishlist"
          >
            <Heart size={20} />
            {wishlistIds.length > 0 && <span className="icon-badge">{wishlistIds.length}</span>}
          </Link>

          <Link
            to="/compare"
            className="navbar__icon-btn navbar__compare-mobile"
            aria-label={`Compare ${compareIds.length} items`}
            title="Compare"
          >
            <Scale size={20} />
            {compareIds.length > 0 && <span className="icon-badge">{compareIds.length}</span>}
          </Link>

          {demoUser ? (
            <div className="navbar__user">
              <Link to="/wishlist" className="navbar__user-chip" title={`Signed in as ${demoUser.email}`}>
                <User size={15} />
                <span>{demoUser.name}</span>
              </Link>
              <button
                type="button"
                className="navbar__logout-btn"
                onClick={logoutDemo}
                aria-label="Sign out"
                title="Sign out"
              >
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <div className="navbar__auth">
              <Link to="/login" className="btn btn-ghost btn-sm">
                Log in
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Sign up
              </Link>
            </div>
          )}

          <button
            type="button"
            className="navbar__hamburger"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {menuOpen && (
        <div className="mobile-menu">
          <div className="container mobile-menu__inner">
            <form className="mobile-menu__search" onSubmit={handleSearchSubmit}>
              <Search size={17} />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search smartphones, laptops, fashion..."
              />
              <button type="submit" className="btn btn-primary btn-sm">
                Search
              </button>
            </form>

            <nav className="mobile-menu__links" aria-label="Mobile navigation">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) => `mobile-menu__link ${isActive ? 'is-active' : ''}`}
                >
                  <span>{item.label}</span>
                  {item.to === '/compare' && compareIds.length > 0 && (
                    <span className="pill-count">{compareIds.length}</span>
                  )}
                </NavLink>
              ))}
              <NavLink
                to="/wishlist"
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) => `mobile-menu__link ${isActive ? 'is-active' : ''}`}
              >
                <span>Wishlist</span>
                {wishlistIds.length > 0 && <span className="pill-count">{wishlistIds.length}</span>}
              </NavLink>
            </nav>

            <div className="mobile-menu__auth">
              {demoUser ? (
                <button
                  type="button"
                  className="btn btn-outline btn-full"
                  onClick={() => {
                    logoutDemo();
                    setMenuOpen(false);
                  }}
                >
                  <LogOut size={16} />
                  Sign out ({demoUser.name})
                </button>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="btn btn-outline btn-full"
                    onClick={() => setMenuOpen(false)}
                  >
                    Log in
                  </Link>
                  <Link
                    to="/register"
                    className="btn btn-primary btn-full"
                    onClick={() => setMenuOpen(false)}
                  >
                    Create Free Account
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
