import { useEffect, useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { getCustomerProfile } from '../services/api';
import { isTokenValidForRole } from '../utils/jwt';

export default function UserProtectedRoute() {
  const token = localStorage.getItem('token');
  const hasValidClientToken = isTokenValidForRole(token, 'user');
  const [status, setStatus] = useState('checking');

  useEffect(() => {
    if (!hasValidClientToken) {
      if (token) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
      return undefined;
    }

    let active = true;
    getCustomerProfile()
      .then((res) => {
        if (!active) return;
        const payload = res.data?.data || res.data || {};
        if (payload.role !== 'user') {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          setStatus('unauthorized');
          return;
        }
        setStatus('authorized');
      })
      .catch(() => {
        if (!active) return;
        localStorage.removeItem('token');
        localStorage.removeItem('user');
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
        aria-label="Verifying account"
      >
        <span className="vj-spinner" style={{ width: '24px', height: '24px' }} />
      </div>
    );
  }

  return effectiveStatus === 'authorized' ? <Outlet /> : <Navigate to="/login" replace />;
}
