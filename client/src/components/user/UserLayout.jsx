import { NavLink, useNavigate, Link } from 'react-router-dom';
import {
  Home,
  Folder,
  UploadCloud,
  Scissors,
  FileText,
  User,
  LogOut,
  Search,
  Bell,
  Film,
} from 'lucide-react';
import '../../styles/userDashboard.css';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: Home, end: true },
  { to: '/portfolio', label: 'Portfolio', icon: Folder },
  { to: '/services', label: 'Editing Services', icon: Scissors },
  { to: '/contact', label: 'New Request', icon: UploadCloud },
  { to: '/about', label: 'Studio Info', icon: FileText },
];

export default function UserLayout({
  user,
  unreadCount = 0,
  searchQuery = '',
  onSearchChange,
  onClearNotifications,
  children,
}) {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login', { replace: true });
  };

  return (
    <div className="vj-shell">
      <aside className="vj-sidebar">
        <div className="vj-brand">
          <div style={{ color: 'var(--gold)', display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <Film size={22} />
            <h2 style={{ margin: 0, fontSize: 17, letterSpacing: '0.1em' }}>VJ VISUALS</h2>
          </div>
          <p style={{ marginTop: 4 }}>Client Portal</p>
        </div>

        <nav className="vj-nav">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => `vj-nav-item ${isActive ? 'active' : ''}`}
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
          <button type="button" onClick={handleLogout} className="vj-nav-item">
            <LogOut size={18} />
            <span>Sign Out</span>
          </button>
        </nav>

        <div className="vj-sidebar-cta">
          <h4>Need a New Edit?</h4>
          <Link to="/contact" className="vj-btn-gold" style={{ width: '100%', justifyContent: 'center' }}>
            Start a Request
          </Link>
        </div>
      </aside>

      <div className="vj-main">
        <header className="vj-topbar">
          <div className="vj-search">
            <Search size={16} color="#9CA3AF" />
            <input
              type="text"
              placeholder="Search projects..."
              value={searchQuery}
              onChange={(e) => onSearchChange?.(e.target.value)}
            />
          </div>

          <div className="vj-topbar-right">
            <button
              type="button"
              className="vj-bell"
              onClick={onClearNotifications}
              aria-label="Notifications"
            >
              <Bell size={20} />
              {unreadCount > 0 && <span className="vj-badge">{unreadCount}</span>}
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: '50%',
                  background: '#16161A',
                  border: '1px solid rgba(255,255,255,0.08)',
                  display: 'grid',
                  placeItems: 'center',
                  color: 'var(--gold)',
                  fontWeight: 600,
                }}
              >
                {(user?.name || 'C')[0].toUpperCase()}
              </div>
              <div>
                <div style={{ fontSize: 14, fontWeight: 600 }}>{user?.name || 'Client'}</div>
                <div style={{ fontSize: 11, color: '#9CA3AF' }}>
                  <User size={10} style={{ display: 'inline', marginRight: 4, verticalAlign: '-1px' }} />
                  Client Account
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="vj-content">{children}</main>
      </div>
    </div>
  );
}
