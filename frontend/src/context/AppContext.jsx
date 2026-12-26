import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  PRODUCTS as DEMO_PRODUCTS,
  CATEGORIES as DEMO_CATEGORIES,
  DEALS as DEMO_DEALS,
  CASHBACK_RETAILERS as DEMO_CASHBACK_RETAILERS,
} from '../data/products';
import {
  API_CONFIG,
  apiService,
  clearAuthToken,
  getAuthToken,
  setAuthToken,
} from '../services/api';

const STORAGE_KEYS = {
  wishlist: 'droppin_demo_wishlist_v1',
  compare: 'droppin_demo_compare_v1',
  user: 'droppin_demo_user_v1',
};

const AppContext = createContext(null);

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function AppProvider({ children }) {
  const [products, setProducts] = useState(DEMO_PRODUCTS);
  const [categories, setCategories] = useState(DEMO_CATEGORIES);
  const [deals, setDeals] = useState(DEMO_DEALS);
  const [cashbackRetailers, setCashbackRetailers] = useState(DEMO_CASHBACK_RETAILERS);
  const [dataSource, setDataSource] = useState(API_CONFIG.useDemoData ? 'demo' : 'connecting');
  const [dbEngine, setDbEngine] = useState('');
  const [apiNotice, setApiNotice] = useState('');

  const [wishlistIds, setWishlistIds] = useState(() => {
    const saved = readStorage(STORAGE_KEYS.wishlist, ['aether-pro-16', 'pulse-anc-studio']);
    return Array.isArray(saved)
      ? saved.filter((id) => DEMO_PRODUCTS.some((p) => p.id === id))
      : [];
  });

  const [compareIds, setCompareIds] = useState(() => {
    const saved = readStorage(STORAGE_KEYS.compare, ['aether-pro-16', 'novax-ultra-5g']);
    return Array.isArray(saved)
      ? saved.filter((id) => DEMO_PRODUCTS.some((p) => p.id === id)).slice(0, 3)
      : [];
  });

  const [demoUser, setDemoUser] = useState(() => readStorage(STORAGE_KEYS.user, null));
  const [toast, setToast] = useState(null);

  // Load live catalog from FastAPI + PostgreSQL when VITE_USE_DEMO_DATA=false
  useEffect(() => {
    if (API_CONFIG.useDemoData) return undefined;

    let cancelled = false;
    async function loadFromBackend() {
      try {
        const [health, apiCategories, apiProducts, apiDeals, apiRetailers] = await Promise.all([
          apiService.getHealth(),
          apiService.getCategories(),
          apiService.getProducts(),
          apiService.getDeals(),
          apiService.getCashbackRetailers(),
        ]);
        if (cancelled) return;
        setCategories(apiCategories);
        setProducts(apiProducts);
        setDeals(apiDeals);
        setCashbackRetailers(apiRetailers);
        setDbEngine(health?.database_engine || 'database');
        setDataSource('api');
        setApiNotice('');

        // If a JWT token exists, restore user & wishlist from PostgreSQL
        if (getAuthToken()) {
          try {
            const [me, remoteWishlist] = await Promise.all([
              apiService.getMe(),
              apiService.getWishlist(),
            ]);
            if (cancelled) return;
            setDemoUser(me);
            setWishlistIds(remoteWishlist.product_ids || []);
          } catch {
            clearAuthToken();
            if (!cancelled) setDemoUser(null);
          }
        }
      } catch (err) {
        if (cancelled) return;
        setDataSource('fallback');
        setApiNotice(
          err.message ||
            'Backend API unreachable. Showing local sample data until FastAPI + PostgreSQL are running.'
        );
      }
    }

    loadFromBackend();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.wishlist, JSON.stringify(wishlistIds));
    } catch {
      // Ignore storage quota errors in restricted browsing modes
    }
  }, [wishlistIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.compare, JSON.stringify(compareIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [compareIds]);

  useEffect(() => {
    try {
      if (demoUser) {
        localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(demoUser));
      } else {
        localStorage.removeItem(STORAGE_KEYS.user);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [demoUser]);

  const showToast = useCallback((message, type = 'info') => {
    const id = Date.now();
    setToast({ id, message, type });
    setTimeout(() => {
      setToast((current) => (current && current.id === id ? null : current));
    }, 2800);
  }, []);

  const isInWishlist = useCallback((productId) => wishlistIds.includes(productId), [wishlistIds]);

  const syncWishlistItem = useCallback(
    async (action, productId) => {
      if (API_CONFIG.useDemoData || !getAuthToken()) return;
      try {
        if (action === 'add') {
          await apiService.addWishlistItem(productId);
        } else if (action === 'remove') {
          await apiService.removeWishlistItem(productId);
        } else if (action === 'clear') {
          await apiService.syncWishlist([]);
        }
      } catch (err) {
        showToast(err.message || 'Could not sync wishlist with backend', 'warning');
      }
    },
    [showToast]
  );

  const toggleWishlist = useCallback(
    (productId) => {
      const product = products.find((p) => p.id === productId);
      const alreadySaved = wishlistIds.includes(productId);
      if (alreadySaved) {
        setWishlistIds((prev) => prev.filter((id) => id !== productId));
        showToast(`Removed ${product?.name || 'item'} from Wishlist`, 'info');
        syncWishlistItem('remove', productId);
      } else {
        setWishlistIds((prev) => (prev.includes(productId) ? prev : [productId, ...prev]));
        showToast(`Saved ${product?.name || 'item'} to Wishlist`, 'success');
        syncWishlistItem('add', productId);
      }
    },
    [products, wishlistIds, showToast, syncWishlistItem]
  );

  const removeFromWishlist = useCallback(
    (productId) => {
      const product = products.find((p) => p.id === productId);
      setWishlistIds((prev) => prev.filter((id) => id !== productId));
      syncWishlistItem('remove', productId);
      showToast(`Removed ${product?.name || 'item'} from Wishlist`, 'info');
    },
    [products, showToast, syncWishlistItem]
  );

  const clearWishlist = useCallback(() => {
    setWishlistIds([]);
    syncWishlistItem('clear');
    showToast('Wishlist cleared', 'info');
  }, [showToast, syncWishlistItem]);

  const isInCompare = useCallback((productId) => compareIds.includes(productId), [compareIds]);

  const toggleCompare = useCallback(
    (productId) => {
      const product = products.find((p) => p.id === productId);
      const alreadyCompared = compareIds.includes(productId);
      if (alreadyCompared) {
        setCompareIds((prev) => prev.filter((id) => id !== productId));
        showToast(`Removed ${product?.name || 'item'} from Compare`, 'info');
        return;
      }
      if (compareIds.length >= 3) {
        showToast('You can compare up to 3 products at once', 'warning');
        return;
      }
      setCompareIds((prev) => (prev.includes(productId) || prev.length >= 3 ? prev : [...prev, productId]));
      showToast(`Added ${product?.name || 'item'} to Compare`, 'success');
    },
    [products, compareIds, showToast]
  );

  const removeFromCompare = useCallback((productId) => {
    setCompareIds((prev) => prev.filter((id) => id !== productId));
  }, []);

  const clearCompare = useCallback(() => {
    setCompareIds([]);
    showToast('Comparison list cleared', 'info');
  }, [showToast]);

  const loginDemo = useCallback(
    async (user, token = null) => {
      setDemoUser(user);
      if (token) {
        setAuthToken(token);
        showToast(`Welcome, ${user.name}!`, 'success');
        try {
          const remote = await apiService.getWishlist();
          if (Array.isArray(remote.product_ids)) {
            if (remote.product_ids.length > 0) {
              setWishlistIds(remote.product_ids);
            } else if (wishlistIds.length > 0) {
              await apiService.syncWishlist(wishlistIds);
            }
          }
        } catch {
          // Keep local wishlist if sync fails temporarily
        }
      } else {
        showToast(`Welcome, ${user.name}! (Demo session)`, 'success');
      }
    },
    [showToast, wishlistIds]
  );

  const logoutDemo = useCallback(() => {
    clearAuthToken();
    setDemoUser(null);
    showToast('Signed out', 'info');
  }, [showToast]);

  const wishlistProducts = wishlistIds
    .map((id) => products.find((p) => p.id === id))
    .filter(Boolean);

  const compareProducts = compareIds
    .map((id) => products.find((p) => p.id === id))
    .filter(Boolean);

  return (
    <AppContext.Provider
      value={{
        products,
        categories,
        deals,
        cashbackRetailers,
        dataSource,
        dbEngine,
        apiNotice,
        wishlistIds,
        wishlistProducts,
        isInWishlist,
        toggleWishlist,
        removeFromWishlist,
        clearWishlist,
        compareIds,
        compareProducts,
        isInCompare,
        toggleCompare,
        removeFromCompare,
        clearCompare,
        demoUser,
        loginDemo,
        logoutDemo,
        toast,
        showToast,
        dismissToast: () => setToast(null),
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside <AppProvider>.');
  }
  return ctx;
}
