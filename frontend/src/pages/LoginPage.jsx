import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, ArrowRight, ShieldCheck, AlertCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { apiService } from '../services/api';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '', remember: true });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const { loginDemo } = useApp();
  const navigate = useNavigate();

  const validate = () => {
    const next = {};
    if (!form.email.trim()) {
      next.email = 'Please enter your email address.';
    } else if (!EMAIL_REGEX.test(form.email.trim())) {
      next.email = 'Please enter a valid email address (e.g., you@example.com).';
    }

    if (!form.password) {
      next.password = 'Please enter your password.';
    } else if (form.password.length < 6) {
      next.password = 'Password must be at least 6 characters long.';
    }
    return next;
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    setStatusMessage('');
    try {
      const response = await apiService.login({
        email: form.email.trim(),
        password: form.password,
      });
      loginDemo(response.user, response.access_token);
      setStatusMessage(response.message);
      setTimeout(() => navigate('/'), 500);
    } catch (err) {
      setErrors({ general: err.message || 'Could not sign in. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="container auth-grid">
        <div className="auth-showcase">
          <span className="hero__eyebrow">Droppin Member Preview</span>
          <h1>Welcome back to smarter shopping.</h1>
          <p>
            Sign in to sync your saved wishlist and comparisons through the FastAPI backend.
          </p>
          <ul className="auth-benefits">
            <li>
              <ShieldCheck size={18} />
              <span>Full client-side validation & bcrypt password hashing</span>
            </li>
            <li>
              <ShieldCheck size={18} />
              <span>JWT authentication powered by Python FastAPI</span>
            </li>
            <li>
              <ShieldCheck size={18} />
              <span>Wishlist syncs automatically with your backend account</span>
            </li>
          </ul>
        </div>

        <div className="auth-card">
          <div className="auth-card__head">
            <h2>Log in to Droppin</h2>
            <p>
              New here? <Link to="/register">Create a free account</Link>
            </p>
          </div>

          {errors.general && (
            <div className="form-alert form-alert--error">
              <AlertCircle size={16} />
              <span>{errors.general}</span>
            </div>
          )}

          {statusMessage && (
            <div className="form-alert form-alert--success">
              <ShieldCheck size={16} />
              <span>{statusMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label htmlFor="login-email">Email Address</label>
              <div className={`input-icon-wrap ${errors.email ? 'has-error' : ''}`}>
                <Mail size={17} />
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  autoComplete="email"
                />
              </div>
              {errors.email && <span className="field-error">{errors.email}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="login-password">Password</label>
              <div className={`input-icon-wrap ${errors.password ? 'has-error' : ''}`}>
                <Lock size={17} />
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((p) => !p)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {errors.password && <span className="field-error">{errors.password}</span>}
            </div>

            <div className="auth-row">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="remember"
                  checked={form.remember}
                  onChange={handleChange}
                />
                <span>Remember me (demo)</span>
              </label>
              <span className="demo-muted-text">Demo mode only</span>
            </div>

            <button type="submit" className="btn btn-primary btn-lg btn-full" disabled={submitting}>
              {submitting ? 'Signing in...' : 'Log In'}
              <ArrowRight size={17} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
