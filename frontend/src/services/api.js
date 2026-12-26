/**
 * Droppin Centralized API Service
 * -------------------------------------------------------------------
 * Connects the React frontend to the Python FastAPI + PostgreSQL backend:
 *   Default API base URL: http://localhost:8000/api/v1
 *
 * Mode switch via `frontend/.env.local`:
 *   VITE_API_BASE_URL=http://localhost:8000/api/v1
 *   VITE_USE_DEMO_DATA=false   # set to false to use live FastAPI + PostgreSQL
 */

import {
  PRODUCTS,
  CATEGORIES,
  DEALS,
  CASHBACK_RETAILERS,
  getProductPricing,
} from '../data/products';

const TOKEN_STORAGE_KEY = 'droppin_auth_token_v1';

export const API_CONFIG = {
  baseUrl: (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1').replace(/\/$/, ''),
  useDemoData: import.meta.env.VITE_USE_DEMO_DATA !== 'false',
  timeoutMs: 35000,
};

export function getAuthToken() {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setAuthToken(token) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors in restricted browsing modes
  }
}

export function clearAuthToken() {
  setAuthToken(null);
}

function extractErrorMessage(data, fallback) {
  if (!data) return fallback;
  if (typeof data.detail === 'string') return data.detail;
  if (Array.isArray(data.detail) && data.detail.length > 0) {
    return data.detail.map((item) => item.msg || JSON.stringify(item)).join('; ');
  }
  if (typeof data.message === 'string') return data.message;
  return fallback;
}

async function request(endpoint, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), API_CONFIG.timeoutMs);
  const token = getAuthToken();

  try {
    const response = await fetch(`${API_CONFIG.baseUrl}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {}),
      },
      signal: controller.signal,
    });

    const isJson = (response.headers.get('content-type') || '').includes('application/json');
    const data = isJson ? await response.json() : null;

    if (!response.ok) {
      throw new Error(
        extractErrorMessage(data, `API error (${response.status}): ${response.statusText}`)
      );
    }

    return data;
  } catch (err) {
    if (err?.name === 'AbortError') {
      throw new Error(
        'The server took too long to respond (free hosts may be waking up). Please try again shortly.'
      );
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

export const apiService = {
  /** GET /health */
  async getHealth() {
    return request('/health');
  },

  /** GET /products?search=&category=&sort=&minCashback= */
  async getProducts(params = {}) {
    if (!API_CONFIG.useDemoData) {
      const cleanParams = Object.fromEntries(
        Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '')
      );
      const query = new URLSearchParams(cleanParams).toString();
      return request(`/products${query ? `?${query}` : ''}`);
    }

    let list = [...PRODUCTS];
    const search = (params.search || '').trim().toLowerCase();

    if (params.category && params.category !== 'all') {
      list = list.filter((p) => p.category === params.category);
    }

    if (search) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(search) ||
          p.brand.toLowerCase().includes(search) ||
          p.categoryLabel.toLowerCase().includes(search) ||
          p.description.toLowerCase().includes(search)
      );
    }

    if (params.minCashback) {
      const minCb = Number(params.minCashback);
      list = list.filter((p) => getProductPricing(p).bestCashbackOffer.cashbackPercent >= minCb);
    }

    switch (params.sort) {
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
      case 'rating':
        list.sort((a, b) => b.rating - a.rating);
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
      default:
        break;
    }

    return list;
  },

  /** GET /products/:id */
  async getProductById(id) {
    if (!API_CONFIG.useDemoData) {
      return request(`/products/${id}`);
    }
    return PRODUCTS.find((p) => p.id === id) || null;
  },

  /** GET /categories */
  async getCategories() {
    if (!API_CONFIG.useDemoData) {
      return request('/categories');
    }
    return CATEGORIES;
  },

  /** GET /deals */
  async getDeals(category) {
    if (!API_CONFIG.useDemoData) {
      const query = category && category !== 'all' ? `?category=${encodeURIComponent(category)}` : '';
      return request(`/deals${query}`);
    }
    if (category && category !== 'all') {
      return DEALS.filter((d) => d.category === category);
    }
    return DEALS;
  },

  /** GET /cashback/retailers */
  async getCashbackRetailers() {
    if (!API_CONFIG.useDemoData) {
      return request('/cashback/retailers');
    }
    return CASHBACK_RETAILERS;
  },

  /** GET /compare?ids=a,b,c */
  async getComparisonProducts(ids = []) {
    if (!API_CONFIG.useDemoData) {
      return request(`/compare?ids=${encodeURIComponent(ids.join(','))}`);
    }
    return PRODUCTS.filter((p) => ids.includes(p.id));
  },

  /** POST /auth/login */
  async login(credentials) {
    if (!API_CONFIG.useDemoData) {
      return request('/auth/login', {
        method: 'POST',
        body: JSON.stringify(credentials),
      });
    }
    return {
      mode: 'demo',
      access_token: null,
      message: 'Signed in locally in demonstration mode.',
      user: {
        name: credentials.email.split('@')[0],
        email: credentials.email,
      },
    };
  },

  /** POST /auth/register */
  async register(payload) {
    if (!API_CONFIG.useDemoData) {
      return request('/auth/register', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    }
    return {
      mode: 'demo',
      access_token: null,
      message: 'Account created locally in demonstration mode.',
      user: {
        name: payload.fullName,
        email: payload.email,
      },
    };
  },

  /** GET /auth/me */
  async getMe() {
    return request('/auth/me');
  },

  /** GET /wishlist */
  async getWishlist() {
    return request('/wishlist');
  },

  /** POST /wishlist/:productId */
  async addWishlistItem(productId) {
    return request(`/wishlist/${encodeURIComponent(productId)}`, {
      method: 'POST',
    });
  },

  /** DELETE /wishlist/:productId */
  async removeWishlistItem(productId) {
    return request(`/wishlist/${encodeURIComponent(productId)}`, {
      method: 'DELETE',
    });
  },

  /** POST /wishlist/sync */
  async syncWishlist(productIds) {
    if (!API_CONFIG.useDemoData && getAuthToken()) {
      return request('/wishlist/sync', {
        method: 'POST',
        body: JSON.stringify({ product_ids: productIds }),
      });
    }
    return { synced: true, count: productIds.length, product_ids: productIds, mode: 'demo' };
  },
};

export default apiService;
