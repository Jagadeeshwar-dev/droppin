import React, { useState, useMemo } from 'react';
import {
  Calculator,
  Sparkles,
  TrendingUp,
  Clock,
  CheckCircle2,
  Wallet,
} from 'lucide-react';
import {
  CATEGORY_CASHBACK_MULTIPLIERS,
  formatCurrency,
} from '../data/products';
import { useApp } from '../context/AppContext';
import DemoBanner from '../components/DemoBanner';

const MEMBERSHIP_TIERS = [
  { id: 'standard', label: 'Free Member', bonus: 0 },
  { id: 'plus', label: 'Droppin Plus (Demo)', bonus: 1.5 },
  { id: 'pro', label: 'Droppin Pro (Demo)', bonus: 2.5 },
];

export default function CashbackPage() {
  const { cashbackRetailers, categories } = useApp();
  const [amount, setAmount] = useState(15000);
  const [retailerId, setRetailerId] = useState('myntra');
  const [categoryId, setCategoryId] = useState('fashion');
  const [tierId, setTierId] = useState('standard');

  const calculation = useMemo(() => {
    const retailer =
      cashbackRetailers.find((r) => r.id === retailerId) || cashbackRetailers[0];
    const multiplier = CATEGORY_CASHBACK_MULTIPLIERS[categoryId] || 1;
    const tier = MEMBERSHIP_TIERS.find((t) => t.id === tierId) || MEMBERSHIP_TIERS[0];

    const adjustedBase = Math.min(retailer.baseRate * multiplier, retailer.maxRate);
    const totalRate = Number((adjustedBase + tier.bonus).toFixed(2));
    const safeAmount = Math.max(0, Number(amount) || 0);
    const estimatedCashback = Math.round((safeAmount * totalRate) / 100);
    const netCost = Math.max(0, safeAmount - estimatedCashback);
    const annualEstimate = estimatedCashback * 12;

    return {
      retailer,
      adjustedBase: Number(adjustedBase.toFixed(2)),
      bonus: tier.bonus,
      totalRate,
      safeAmount,
      estimatedCashback,
      netCost,
      annualEstimate,
    };
  }, [cashbackRetailers, amount, retailerId, categoryId, tierId]);

  const presetAmounts = [2500, 5000, 15000, 45000, 100000];

  return (
    <div className="page">
      <div className="page-hero">
        <div className="container">
          <span className="section-kicker">
            <Calculator size={14} /> Interactive Cashback Tool
          </span>
          <h1>Calculate Your Estimated Cashback</h1>
          <p>
            Pick a store, product category, and order amount to estimate how much extra cashback
            you could earn on top of retailer discounts.
          </p>
        </div>
      </div>

      <div className="container page-body">
        <DemoBanner />

        <div className="cashback-layout">
          {/* Controls Panel */}
          <div className="calc-card">
            <h2 className="calc-card__title">Cashback Estimator</h2>

            <div className="form-group">
              <label htmlFor="cb-amount">Order Amount (INR)</label>
              <input
                id="cb-amount"
                type="number"
                min="0"
                max="1000000"
                step="500"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="form-input form-input--lg"
              />
              <input
                type="range"
                min="500"
                max="150000"
                step="500"
                value={Math.min(Math.max(Number(amount) || 500, 500), 150000)}
                onChange={(e) => setAmount(Number(e.target.value))}
                className="range-slider"
                aria-label="Order amount slider"
              />
              <div className="preset-row">
                {presetAmounts.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    className={`preset-pill ${Number(amount) === preset ? 'is-active' : ''}`}
                    onClick={() => setAmount(preset)}
                  >
                    {formatCurrency(preset)}
                  </button>
                ))}
              </div>
            </div>

            <div className="calc-grid-2">
              <div className="form-group">
                <label htmlFor="cb-retailer">Retailer (Demo Rate)</label>
                <select
                  id="cb-retailer"
                  value={retailerId}
                  onChange={(e) => setRetailerId(e.target.value)}
                  className="form-input"
                >
                  {cashbackRetailers.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name} (Base {r.baseRate}%)
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="cb-category">Product Category</label>
                <select
                  id="cb-category"
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="form-input"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label>Membership Tier (Preview)</label>
              <div className="tier-selector">
                {MEMBERSHIP_TIERS.map((tier) => (
                  <button
                    key={tier.id}
                    type="button"
                    className={`tier-btn ${tierId === tier.id ? 'is-active' : ''}`}
                    onClick={() => setTierId(tier.id)}
                  >
                    <strong>{tier.label}</strong>
                    <span>{tier.bonus > 0 ? `+${tier.bonus}% bonus` : 'Standard rate'}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Results Summary Card */}
          <div className="calc-result-card">
            <div className="calc-result-card__head">
              <Sparkles size={18} />
              <span>Estimated Demo Reward</span>
            </div>

            <div className="calc-result-card__amount">
              {formatCurrency(calculation.estimatedCashback)}
            </div>
            <p className="calc-result-card__sub">
              Combined demo rate: <strong>{calculation.totalRate}%</strong> on{' '}
              {calculation.retailer.name}
            </p>

            <div className="calc-breakdown">
              <div>
                <span>Order Value</span>
                <strong>{formatCurrency(calculation.safeAmount)}</strong>
              </div>
              <div>
                <span>Category-Adjusted Base Rate</span>
                <strong>{calculation.adjustedBase}%</strong>
              </div>
              <div>
                <span>Tier Bonus</span>
                <strong>+{calculation.bonus}%</strong>
              </div>
              <div className="calc-breakdown__divider" />
              <div>
                <span>Net Cost After Cashback</span>
                <strong className="text-cyan">{formatCurrency(calculation.netCost)}</strong>
              </div>
              <div>
                <span>If spent monthly (12x)</span>
                <strong>{formatCurrency(calculation.annualEstimate)} / yr</strong>
              </div>
            </div>

            <div className="calc-result-card__note">
              <Clock size={15} />
              <span>Typical sample tracking window: {calculation.retailer.payoutDays}</span>
            </div>
          </div>
        </div>

        {/* Sample Retailer Rates Table */}
        <section className="rates-section">
          <div className="section-header">
            <div>
              <span className="section-kicker">Rate Preview</span>
              <h2>Sample Retailer Cashback Rates</h2>
            </div>
          </div>

          <div className="table-card">
            <div className="table-scroll">
              <table className="compare-table">
                <thead>
                  <tr>
                    <th>Retailer</th>
                    <th>Base Demo Rate</th>
                    <th>Max Category Rate</th>
                    <th>Estimated Tracking Window</th>
                    <th>Sample Status</th>
                  </tr>
                </thead>
                <tbody>
                  {cashbackRetailers.map((r) => (
                    <tr key={r.id}>
                      <td><strong>{r.name}</strong></td>
                      <td>{r.baseRate}%</td>
                      <td>
                        <span className="cashback-chip">
                          <TrendingUp size={12} /> Up to {r.maxRate}%
                        </span>
                      </td>
                      <td>{r.payoutDays}</td>
                      <td>
                        <span className="status-active-pill">
                          <CheckCircle2 size={13} /> Demo Active
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* How Cashback Works Mini Strip */}
        <section className="steps-grid steps-grid--compact">
          <div className="step-card">
            <Wallet size={22} className="step-card__icon" />
            <h3>1. Estimate First</h3>
            <p>Use the calculator above to preview effective costs before buying.</p>
          </div>
          <div className="step-card">
            <Sparkles size={22} className="step-card__icon" />
            <h3>2. Track Orders</h3>
            <p>Future FastAPI + PostgreSQL integration will track verified clicks & payouts.</p>
          </div>
          <div className="step-card">
            <CheckCircle2 size={22} className="step-card__icon" />
            <h3>3. Withdraw Rewards</h3>
            <p>Real cashback withdrawal workflows can be connected in a future backend release.</p>
          </div>
        </section>
      </div>
    </div>
  );
}
