import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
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
  Play,
} from 'lucide-react';
import '../../styles/userDashboard.css';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: Home, end: true },
  { to: '/dashboard/projects', label: 'My Projects', icon: Folder },
  { to: '/dashboard/upload', label: 'Upload Media', icon: UploadCloud },
  { to: '/dashboard/services', label: 'Editing Services', icon: Scissors },
  { to: '/dashboard/requests', label: 'My Requests', icon: FileText },
  { to: '/dashboard/profile', label: 'Profile', icon: User },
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
    navigate('/login');
  };

  return (
    <div className="vj-shell">
      <aside className="vj-sidebar">
        <div className="vj-brand">
          <div style={{ color: '#E5B94C', fontWeight: 800, fontSize: 28, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            VJ <Play size={22} fill="#E5B94C" />
          </div>
          <h2>VJ VISUALS</h2>
          <p>Edit • Create • Inspire</p>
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
            <span>Logout</span>
          </button>
        </nav>

        <div className="vj-sidebar-cta">
          <h4>Turn Your Ideas into Stunning Visuals</h4>
          <a href="/#contact" className="vj-btn-gold" style={{ width: '100%', justifyContent: 'center' }}>
            Contact Us →
          </a>
        </div>
      </aside>

      <div className="vj-main">
        <header className="vj-topbar">
          <div className="vj-search">
            <Search size={16} color="#9A9AA2" />
            <input
              type="text"
              placeholder="Search projects, media, or requests..."
              value={searchQuery}
              onChange={(e) => onSearchChange?.(e.target.value)}
            />
          </div>

          <div className="vj-topbar-right">
            <button type="button" className="vj-bell" onClick={onClearNotifications} title="Notifications">
              <Bell size={20} />
              {unreadCount > 0 && <span className="vj-badge">{unreadCount}</span>}
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: '50%',
                  background: '#262629',
                  display: 'grid',
                  placeItems: 'center',
                  color: '#E5B94C',
                  fontWeight: 700,
                }}
              >
                {(user?.name || 'U')[0].toUpperCase()}
              </div>
              <div>
                <div style={{ fontSize: 14, fontWeight: 600 }}>{user?.name || 'Client'}</div>
                <div style={{ fontSize: 11, color: '#9A9AA2' }}>{user?.role || 'User'}</div>
              </div>
            </div>
          </div>
        </header>

        <main className="vj-content">{children}</main>
      </div>
    </div>
  );
}