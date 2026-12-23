import { useEffect, useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { getAdminProfile } from '../services/api';
import { isTokenValidForRole } from '../utils/jwt';

export default function ProtectedRoute() {
  const token = localStorage.getItem('vj_admin_token');
  const hasValidClientToken = isTokenValidForRole(token, 'admin');
  const [status, setStatus] = useState('checking');

  useEffect(() => {
    if (!hasValidClientToken) {
      if (token) localStorage.removeItem('vj_admin_token');
      return undefined;
    }

    let active = true;
    getAdminProfile()
      .then((res) => {
        if (!active) return;
        const payload = res.data?.data || res.data || {};
        if (payload.role !== 'admin') {
          localStorage.removeItem('vj_admin_token');
          setStatus('unauthorized');
          return;
        }
        setStatus('authorized');
      })
      .catch(() => {
        if (!active) return;
        localStorage.removeItem('vj_admin_token');
        setStatus('unauthorized');
      });

    return () => {
      active = false;
    };
  }, [token, hasValidClientToken]);

  const effectiveStatus = hasValidClientToken ? status : 'unauthorized';

  if (effectiveStatus === 'checking') {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'grid',
          placeItems: 'center',
          backgroundColor: '#0B0B0D',
          color: '#D4AF37',
        }}
        aria-label="Verifying admin access"
      >
        <span className="vj-spinner" style={{ width: '24px', height: '24px' }} />
      </div>
    );
  }

  return effectiveStatus === 'authorized' ? <Outlet /> : <Navigate to="/admin/login" replace />;
}
