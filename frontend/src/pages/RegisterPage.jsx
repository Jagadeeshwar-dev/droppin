import React, { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { apiService } from '../services/api';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getPasswordStrength(password) {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  const labels = ['Weak', 'Fair', 'Good', 'Strong'];
  const colors = ['#dc2626', '#d97706', '#0284c7', '#059669'];
  return {
    score,
    label: password ? labels[Math.max(0, score - 1)] : '',
    color: password ? colors[Math.max(0, score - 1)] : '#e2e8f0',
  };
}

export default function RegisterPage() {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    acceptTerms: false,
  });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const { loginDemo } = useApp();
  const navigate = useNavigate();

  const strength = useMemo(() => getPasswordStrength(form.password), [form.password]);

  const validate = () => {
    const next = {};
    if (!form.fullName.trim()) {
      next.fullName = 'Please enter your full name.';
    } else if (form.fullName.trim().length < 2) {
      next.fullName = 'Name must be at least 2 characters long.';
    }

    if (!form.email.trim()) {
      next.email = 'Please enter your email address.';
    } else if (!EMAIL_REGEX.test(form.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }

    if (!form.password) {
      next.password = 'Please create a password.';
    } else if (form.password.length < 8) {
      next.password = 'Password must be at least 8 characters long.';
    }

    if (!form.confirmPassword) {
      next.confirmPassword = 'Please confirm your password.';
    } else if (form.password !== form.confirmPassword) {
      next.confirmPassword = 'Passwords do not match.';
    }

    if (!form.acceptTerms) {
      next.acceptTerms = 'Please accept the demo terms to continue.';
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
      const response = await apiService.register({
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        password: form.password,
      });
      loginDemo(response.user, response.access_token);
      setStatusMessage(response.message);
      setTimeout(() => navigate('/'), 600);
    } catch (err) {
      setErrors({ general: err.message || 'Registration failed. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="container auth-grid">
        <div className="auth-showcase">
          <span className="hero__eyebrow">Start Saving Smarter</span>
          <h1>Create your free Droppin account.</h1>
          <p>
            Create an account to save your wishlist in the backend database, compare store prices
            across categories, and estimate cashback rewards.
          </p>
          <ul className="auth-benefits">
            <li>
              <ShieldCheck size={18} />
              <span>Real-time form validation & password strength meter</span>
            </li>
            <li>
              <ShieldCheck size={18} />
              <span>Passwords securely hashed with bcrypt via FastAPI</span>
            </li>
            <li>
              <ShieldCheck size={18} />
              <span>Instant JWT sign-in & persistent wishlist after signup</span>
            </li>
          </ul>
        </div>

        <div className="auth-card">
          <div className="auth-card__head">
            <h2>Create Account</h2>
            <p>
              Already have an account? <Link to="/login">Log in</Link>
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
              <label htmlFor="reg-name">Full Name</label>
              <div className={`input-icon-wrap ${errors.fullName ? 'has-error' : ''}`}>
                <User size={17} />
                <input
                  id="reg-name"
                  name="fullName"
                  type="text"
                  value={form.fullName}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  autoComplete="name"
                />
              </div>
              {errors.fullName && <span className="field-error">{errors.fullName}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="reg-email">Email Address</label>
              <div className={`input-icon-wrap ${errors.email ? 'has-error' : ''}`}>
                <Mail size={17} />
                <input
                  id="reg-email"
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
              <label htmlFor="reg-password">Password</label>
              <div className={`input-icon-wrap ${errors.password ? 'has-error' : ''}`}>
                <Lock size={17} />
                <input
                  id="reg-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Minimum 8 characters"
                  autoComplete="new-password"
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
              {form.password && (
                <div className="strength-meter">
                  <div className="strength-meter__bar">
                    <span
                      style={{
                        width: `${(strength.score / 4) * 100}%`,
                        backgroundColor: strength.color,
                      }}
                    />
                  </div>
                  <small style={{ color: strength.color }}>{strength.label}</small>
                </div>
              )}
              {errors.password && <span className="field-error">{errors.password}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="reg-confirm">Confirm Password</label>
              <div className={`input-icon-wrap ${errors.confirmPassword ? 'has-error' : ''}`}>
                <Lock size={17} />
                <input
                  id="reg-confirm"
                  name="confirmPassword"
                  type={showPassword ? 'text' : 'password'}
                  value={form.confirmPassword}
                  onChange={handleChange}
                  placeholder="Re-enter your password"
                  autoComplete="new-password"
                />
              </div>
              {errors.confirmPassword && (
                <span className="field-error">{errors.confirmPassword}</span>
              )}
            </div>

            <div className="form-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="acceptTerms"
                  checked={form.acceptTerms}
                  onChange={handleChange}
                />
                <span>I understand catalog prices and offers are sample demonstration data.</span>
              </label>
              {errors.acceptTerms && <span className="field-error">{errors.acceptTerms}</span>}
            </div>

            <button type="submit" className="btn btn-primary btn-lg btn-full" disabled={submitting}>
              {submitting ? 'Creating account...' : 'Create Account'}
              <ArrowRight size={17} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
