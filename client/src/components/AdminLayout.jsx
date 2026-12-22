import { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Film,
  MessageSquare,
  Settings,
  LogOut,
  Menu,
  X,
  ExternalLink,
  User,
} from 'lucide-react';
import '../styles/admin.css';

const navItems = [
  { to: '/admin/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/admin/portfolio', label: 'Portfolio', icon: Film },
  { to: '/admin/messages', label: 'Messages', icon: MessageSquare },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

export default function AdminLayout({ title, subtitle, actions, children }) {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('vj_admin_token');
    navigate('/admin/login', { replace: true });
  };

  return (
    <div className="adm-shell">
      <div
        className={`adm-overlay ${open ? 'open' : ''}`}
        onClick={() => setOpen(false)}
      />

      <aside className={`adm-sidebar ${open ? 'open' : ''}`}>
        <div className="adm-brand">
          <Film size={20} />
          <span>VJ VISUALS</span>
        </div>

        <nav className="adm-nav">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `adm-nav-item ${isActive ? 'active' : ''}`}
              onClick={() => setOpen(false)}
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="adm-sidebar-footer">
          <Link to="/dashboard" className="adm-nav-item" onClick={() => setOpen(false)}>
            <User size={18} />
            <span>Client Portal</span>
          </Link>
          <Link to="/" className="adm-nav-item" onClick={() => setOpen(false)}>
            <ExternalLink size={18} />
            <span>Live Site</span>
          </Link>
          <button
            type="button"
            className="adm-nav-item adm-nav-danger"
            onClick={handleLogout}
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <div className="adm-main">
        <header className="adm-topbar">
          <div className="adm-topbar-left">
            <button
              type="button"
              className="adm-mobile-btn"
              aria-label="Toggle menu"
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
            <div>
              <h1>{title}</h1>
              {subtitle && <p>{subtitle}</p>}
            </div>
          </div>
          {actions && <div>{actions}</div>}
        </header>

        <div className="adm-content">{children}</div>
      </div>
    </div>
  );
}