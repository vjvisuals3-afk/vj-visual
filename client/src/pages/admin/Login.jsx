import { useState } from 'react';
import { Navigate, useNavigate, Link } from 'react-router-dom';
import {
  Eye,
  EyeOff,
  Lock,
  Mail,
  Film,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';
import { loginAdmin } from '../../services/api';
import { isTokenValidForRole } from '../../utils/jwt';
import '../../styles/auth.css';

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  if (isTokenValidForRole(localStorage.getItem('vj_admin_token'), 'admin')) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  const validate = () => {
    const errors = {};
    if (!email.trim()) {
      errors.email = 'Admin email or username is required.';
    }
    if (!password) {
      errors.password = 'Password is required.';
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
      const res = await loginAdmin({ email: email.trim(), password });
      const payload = res.data?.data || res.data || {};
      const token =
        payload.token ||
        payload.accessToken ||
        res.data?.token ||
        res.data?.accessToken;
      const role = payload.role || payload.user?.role;

      if (!token) {
        setError('Sign-in failed: no authentication token was returned.');
        return;
      }

      if (role && String(role).toLowerCase() !== 'admin') {
        setError('Unauthorized access. This portal is restricted to administrators.');
        return;
      }

      localStorage.setItem('vj_admin_token', token);
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      const status = err.response?.status;
      if (status === 403) {
        setError('Unauthorized access. Administrator privileges are required.');
      } else {
        setError(
          err.response?.data?.message ||
            err.response?.data?.error ||
            'Invalid credentials. Please verify your email and password.'
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="vj-auth-page">
      <Link to="/" className="vj-auth-logo" aria-label="VJ Visuals Home">
        <span className="vj-auth-logo-mark">
          <Film size={18} />
        </span>
        <span>VJ VISUALS</span>
      </Link>

      <div className="vj-auth-card vj-auth-card-admin">
        <div className="vj-auth-header">
          <div className="vj-auth-badge">
            <ShieldCheck size={14} strokeWidth={1.75} />
            <span>Admin Portal</span>
          </div>
          <h1 className="vj-auth-title">Administrator Sign In</h1>
          <p className="vj-auth-subtitle">
            Authorized personnel only. Customer accounts cannot access this area.
          </p>
        </div>

        {error && (
          <div className="vj-auth-alert" role="alert">
            <AlertCircle size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
            <span>{error}</span>
          </div>
        )}

        <form className="vj-auth-form" onSubmit={handleSubmit} noValidate>
          <div className="vj-auth-field">
            <label htmlFor="admin-email" className="vj-auth-label">
              Admin Email
            </label>
            <div className="vj-auth-input-wrap">
              <Mail size={16} className="vj-auth-input-icon" />
              <input
                id="admin-email"
                type="email"
                className={`vj-auth-input${fieldErrors.email ? ' has-error' : ''}`}
                placeholder="Enter admin email"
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

          <div className="vj-auth-field">
            <label htmlFor="admin-password" className="vj-auth-label">
              Password
            </label>
            <div className="vj-auth-input-wrap">
              <Lock size={16} className="vj-auth-input-icon" />
              <input
                id="admin-password"
                type={showPass ? 'text' : 'password'}
                className={`vj-auth-input vj-auth-input-with-action${fieldErrors.password ? ' has-error' : ''}`}
                placeholder="Enter password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: '' }));
                }}
                autoComplete="current-password"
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
                <span>Verifying...</span>
              </>
            ) : (
              <>
                <span>Access Dashboard</span>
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
