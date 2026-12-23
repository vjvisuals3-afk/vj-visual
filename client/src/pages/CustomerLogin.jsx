import { useState } from 'react';
import { Navigate, useNavigate, Link } from 'react-router-dom';
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  User,
  Phone,
  Film,
  ArrowLeft,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';
import { loginCustomer, registerCustomer } from '../services/api';
import { isTokenValidForRole } from '../utils/jwt';
import '../styles/auth.css';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function CustomerLogin() {
  const navigate = useNavigate();
  const [mode, setMode] = useState('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  if (isTokenValidForRole(localStorage.getItem('token'), 'user')) {
    return <Navigate to="/dashboard" replace />;
  }

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
    setFieldErrors({});
  };

  const validate = () => {
    const errors = {};
    const trimmedEmail = email.trim();

    if (mode === 'signup' && name.trim().length < 2) {
      errors.name = 'Please enter your full name.';
    }

    if (!trimmedEmail) {
      errors.email = 'Email address is required.';
    } else if (!emailPattern.test(trimmedEmail)) {
      errors.email = 'Enter a valid email address.';
    }

    if (mode === 'signup' && phone.trim() && phone.trim().length < 7) {
      errors.phone = 'Enter a valid phone number or leave it blank.';
    }

    if (!password) {
      errors.password = 'Password is required.';
    } else if (mode === 'signup' && password.length < 6) {
      errors.password = 'Password must be at least 6 characters.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!validate()) return;

    setLoading(true);
    try {
      const payload =
        mode === 'signup'
          ? {
              name: name.trim(),
              email: email.trim().toLowerCase(),
              ...(phone.trim() ? { phone: phone.trim() } : {}),
              password,
            }
          : {
              email: email.trim().toLowerCase(),
              password,
            };

      const res =
        mode === 'signup'
          ? await registerCustomer(payload)
          : await loginCustomer(payload);

      const data = res.data?.data || res.data || {};
      const token = data.token || data.accessToken || res.data?.token;
      const user = data.user || {
        _id: data._id,
        name: data.name || name.trim() || 'Client',
        email: data.email || email.trim().toLowerCase(),
      };

      if (!token) {
        setError('Authentication succeeded, but no session token was returned.');
        return;
      }

      if (data.role === 'admin' || user.role === 'admin') {
        setError('Please use the authorized portal for staff accounts.');
        return;
      }

      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      navigate('/dashboard', { replace: true });
    } catch (err) {
      const status = err.response?.status;
      if (status === 404) {
        setError(
          mode === 'signup'
            ? 'Customer registration endpoint is not configured on the server yet.'
            : 'Customer sign-in endpoint is not configured on the server yet.'
        );
      } else {
        setError(
          err.response?.data?.message ||
            err.response?.data?.error ||
            (mode === 'signup'
              ? 'Unable to create your account. Please try again.'
              : 'Invalid email or password.')
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const isSignup = mode === 'signup';

  return (
    <div className="vj-auth-page">
      <Link to="/" className="vj-auth-logo" aria-label="VJ Visuals Home">
        <span className="vj-auth-logo-mark">
          <Film size={18} />
        </span>
        <span>VJ VISUALS</span>
      </Link>

      <div className="vj-auth-card">
        <div className="vj-auth-header">
          <h1 className="vj-auth-title">
            {isSignup ? 'Create your account' : 'Welcome back'}
          </h1>
          <p className="vj-auth-subtitle">
            {isSignup
              ? 'Start managing your projects and deliverables.'
              : 'Sign in to access your client dashboard.'}
          </p>
        </div>

        <div className="vj-auth-tabs" role="tablist" aria-label="Account mode">
          <button
            type="button"
            role="tab"
            aria-selected={!isSignup}
            className={`vj-auth-tab${!isSignup ? ' active' : ''}`}
            onClick={() => switchMode('signin')}
          >
            Sign In
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isSignup}
            className={`vj-auth-tab${isSignup ? ' active' : ''}`}
            onClick={() => switchMode('signup')}
          >
            Create Account
          </button>
        </div>

        {error && (
          <div className="vj-auth-alert" role="alert">
            <AlertCircle size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
            <span>{error}</span>
          </div>
        )}

        <form className="vj-auth-form" onSubmit={handleSubmit} noValidate>
          {isSignup && (
            <div className="vj-auth-field">
              <label htmlFor="customer-name" className="vj-auth-label">
                Full Name
              </label>
              <div className="vj-auth-input-wrap">
                <User size={16} className="vj-auth-input-icon" />
                <input
                  id="customer-name"
                  type="text"
                  className={`vj-auth-input${fieldErrors.name ? ' has-error' : ''}`}
                  placeholder="Enter your name"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (fieldErrors.name) setFieldErrors((p) => ({ ...p, name: '' }));
                  }}
                  autoComplete="name"
                />
              </div>
              {fieldErrors.name && (
                <span className="vj-auth-field-error">{fieldErrors.name}</span>
              )}
            </div>
          )}

          <div className="vj-auth-field">
            <label htmlFor="customer-email" className="vj-auth-label">
              Email Address
            </label>
            <div className="vj-auth-input-wrap">
              <Mail size={16} className="vj-auth-input-icon" />
              <input
                id="customer-email"
                type="email"
                className={`vj-auth-input${fieldErrors.email ? ' has-error' : ''}`}
                placeholder="you@example.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: '' }));
                }}
                autoComplete="email"
              />
            </div>
            {fieldErrors.email && (
              <span className="vj-auth-field-error">{fieldErrors.email}</span>
            )}
          </div>

          {isSignup && (
            <div className="vj-auth-field">
              <label htmlFor="customer-phone" className="vj-auth-label">
                <span>Phone</span>
                <span className="vj-auth-optional">Optional</span>
              </label>
              <div className="vj-auth-input-wrap">
                <Phone size={16} className="vj-auth-input-icon" />
                <input
                  id="customer-phone"
                  type="tel"
                  className={`vj-auth-input${fieldErrors.phone ? ' has-error' : ''}`}
                  placeholder="Enter your phone number"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    if (fieldErrors.phone) setFieldErrors((p) => ({ ...p, phone: '' }));
                  }}
                  autoComplete="tel"
                />
              </div>
              {fieldErrors.phone && (
                <span className="vj-auth-field-error">{fieldErrors.phone}</span>
              )}
            </div>
          )}

          <div className="vj-auth-field">
            <label htmlFor="customer-password" className="vj-auth-label">
              Password
            </label>
            <div className="vj-auth-input-wrap">
              <Lock size={16} className="vj-auth-input-icon" />
              <input
                id="customer-password"
                type={showPass ? 'text' : 'password'}
                className={`vj-auth-input vj-auth-input-with-action${fieldErrors.password ? ' has-error' : ''}`}
                placeholder={isSignup ? 'Create a password' : 'Enter your password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: '' }));
                }}
                autoComplete={isSignup ? 'new-password' : 'current-password'}
              />
              <button
                type="button"
                className="vj-auth-eye"
                aria-label={showPass ? 'Hide password' : 'Show password'}
                onClick={() => setShowPass((v) => !v)}
              >
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {fieldErrors.password && (
              <span className="vj-auth-field-error">{fieldErrors.password}</span>
            )}
          </div>

          <button type="submit" className="vj-auth-submit" disabled={loading}>
            {loading ? (
              <>
                <span className="vj-spinner" aria-hidden="true" />
                <span>{isSignup ? 'Creating Account...' : 'Signing In...'}</span>
              </>
            ) : (
              <>
                <span>{isSignup ? 'Create Account' : 'Sign In'}</span>
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>
      </div>

      <div className="vj-auth-footer">
        <Link to="/" className="vj-auth-back-link">
          <ArrowLeft size={14} />
          <span>Back to Home</span>
        </Link>
      </div>
    </div>
  );
}
