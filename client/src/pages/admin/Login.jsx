import { useState } from 'react';
import { Navigate, useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, Film, ArrowLeft } from 'lucide-react';
import { loginAdmin } from '../../services/api';
import '../../styles/admin.css';

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (localStorage.getItem('vj_admin_token')) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await loginAdmin({ email: email.trim(), password });
      const payload = res.data?.data || res.data || {};
      const token =
        payload.token ||
        payload.accessToken ||
        res.data?.token ||
        res.data?.accessToken;

      if (!token) {
        setError('Login succeeded, but no token was returned by the server.');
        return;
      }

      localStorage.setItem('vj_admin_token', token);
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          'Invalid email or password.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="adm-login-wrap">
      <div className="adm-login-card">
        <div className="adm-login-brand">
          <Film size={24} />
          <span>VJ VISUALS</span>
        </div>
        <p className="adm-login-sub">Admin Portal Sign In</p>

        {error && <div className="adm-alert adm-alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="adm-field">
            <label htmlFor="admin-email">Email Address</label>
            <div className="adm-input-wrap">
              <Mail size={16} className="adm-input-icon" />
              <input
                id="admin-email"
                type="email"
                className="adm-input"
                placeholder="admin@vjvisuals.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>
          </div>

          <div className="adm-field">
            <label htmlFor="admin-password">Password</label>
            <div className="adm-input-wrap">
              <Lock size={16} className="adm-input-icon" />
              <input
                id="admin-password"
                type={showPass ? 'text' : 'password'}
                className="adm-input"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
              />
              <button
                type="button"
                className="adm-input-action"
                aria-label={showPass ? 'Hide password' : 'Show password'}
                onClick={() => setShowPass((v) => !v)}
              >
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="adm-btn adm-btn-gold"
            style={{ width: '100%', marginTop: '0.5rem' }}
            disabled={loading}
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '1.25rem' }}>
          <Link to="/" className="adm-muted" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
            <ArrowLeft size={14} /> Back to Live Site
          </Link>
        </div>
      </div>
    </div>
  );
}