import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Film,
  Star,
  MessageSquare,
  Mail,
  Plus,
  Settings,
  User,
  ArrowRight,
  Video,
  Camera,
  Palette,
  Layers,
} from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';
import { getPortfolio, getContactMessages } from '../../services/api';

const normalizeList = (res, key) => {
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res?.data?.data)) return res.data.data;
  if (Array.isArray(res?.data?.[key])) return res.data[key];
  return [];
};

export default function Dashboard() {
  const [portfolio, setPortfolio] = useState([]);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiWarning, setApiWarning] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      const [pRes, mRes] = await Promise.allSettled([
        getPortfolio(),
        getContactMessages(),
      ]);
      if (!active) return;

      const errors = [];
      if (pRes.status === 'fulfilled') {
        setPortfolio(normalizeList(pRes.value, 'items'));
      } else {
        errors.push('portfolio');
      }
      if (mRes.status === 'fulfilled') {
        setMessages(normalizeList(mRes.value, 'messages'));
      } else {
        errors.push('messages');
      }
      if (errors.length > 0) {
        setApiWarning(
          `Could not load ${errors.join(' and ')} from the backend API. Check VITE_API_URL and server status.`
        );
      }
      setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, []);

  const featuredCount = portfolio.filter((p) => p.featured).length;
  const unreadCount = messages.filter((m) => !(m.isRead ?? m.read)).length;

  const countCategory = (keywords) =>
    portfolio.filter((p) =>
      keywords.some((k) => (p.category || '').toLowerCase().includes(k))
    ).length;

  const serviceBreakdown = [
    { label: 'Video Editing', count: countCategory(['video', 'reel', 'color', 'commercial']), icon: Video },
    { label: 'Photo Editing', count: countCategory(['photo', 'retouch']), icon: Camera },
    { label: 'Graphic Design', count: countCategory(['graphic', 'design', 'poster', 'thumb']), icon: Palette },
    { label: 'Motion Graphics', count: countCategory(['motion', 'vfx', 'anim']), icon: Layers },
  ];

  return (
    <AdminLayout
      title="Admin Dashboard"
      subtitle="Studio overview across projects, inquiries, and site settings"
      actions={
        <Link to="/admin/portfolio" className="adm-btn adm-btn-gold adm-btn-sm">
          <Plus size={16} /> Add Project
        </Link>
      }
    >
      {apiWarning && <div className="adm-alert adm-alert-error">{apiWarning}</div>}

      <div className="adm-kpi-grid">
        <div className="adm-card adm-kpi">
          <div>
            <div className="adm-kpi-val">{loading ? '—' : portfolio.length}</div>
            <div className="adm-kpi-label">Portfolio Projects</div>
          </div>
          <div className="adm-kpi-icon"><Film size={20} /></div>
        </div>

        <div className="adm-card adm-kpi">
          <div>
            <div className="adm-kpi-val">{loading ? '—' : featuredCount}</div>
            <div className="adm-kpi-label">Featured Work</div>
          </div>
          <div className="adm-kpi-icon"><Star size={20} /></div>
        </div>

        <div className="adm-card adm-kpi">
          <div>
            <div className="adm-kpi-val">{loading ? '—' : messages.length}</div>
            <div className="adm-kpi-label">Total Inquiries</div>
          </div>
          <div className="adm-kpi-icon"><MessageSquare size={20} /></div>
        </div>

        <div className="adm-card adm-kpi">
          <div>
            <div className="adm-kpi-val">{loading ? '—' : unreadCount}</div>
            <div className="adm-kpi-label">Unread Messages</div>
          </div>
          <div className="adm-kpi-icon"><Mail size={20} /></div>
        </div>
      </div>

      <div className="adm-card">
        <div className="adm-card-head">
          <h2 className="adm-card-title">Services Breakdown</h2>
          <Link to="/admin/portfolio" className="adm-muted" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
            Manage <ArrowRight size={14} />
          </Link>
        </div>
        <div className="adm-kpi-grid">
          {serviceBreakdown.map(({ label, count, icon: Icon }) => (
            <div key={label} className="adm-list-item" style={{ alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
                <Icon size={18} style={{ color: 'var(--adm-gold)' }} />
                <span>{label}</span>
              </div>
              <span className="adm-badge">{loading ? '—' : `${count} items`}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="adm-grid-2">
        <div className="adm-card">
          <div className="adm-card-head">
            <h2 className="adm-card-title">Recent Inquiries</h2>
            <Link to="/admin/messages" className="adm-muted">View all</Link>
          </div>
          {loading ? (
            <div className="adm-empty">Loading inquiries...</div>
          ) : messages.length === 0 ? (
            <div className="adm-empty">No inquiries yet.</div>
          ) : (
            <div className="adm-list">
              {messages.slice(0, 5).map((m) => (
                <div key={m._id || m.id} className="adm-list-item">
                  <div>
                    <div style={{ fontWeight: 600 }}>{m.name || 'Unnamed sender'}</div>
                    <div className="adm-muted">{m.email}</div>
                    <div className="adm-muted" style={{ marginTop: '0.25rem' }}>
                      {(m.message || '').slice(0, 80)}
                      {(m.message || '').length > 80 ? '...' : ''}
                    </div>
                  </div>
                  <span className={`adm-badge ${(m.isRead ?? m.read) ? 'adm-badge-muted' : ''}`}>
                    {(m.isRead ?? m.read) ? 'Read' : 'New'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="adm-card">
          <div className="adm-card-head">
            <h2 className="adm-card-title">Recent Portfolio</h2>
            <Link to="/admin/portfolio" className="adm-muted">View all</Link>
          </div>
          {loading ? (
            <div className="adm-empty">Loading portfolio...</div>
          ) : portfolio.length === 0 ? (
            <div className="adm-empty">No portfolio items yet.</div>
          ) : (
            <div className="adm-list">
              {portfolio.slice(0, 5).map((item) => (
                <div key={item._id || item.id} className="adm-list-item" style={{ alignItems: 'center' }}>
                  <div>
                    <div style={{ fontWeight: 600 }}>{item.title}</div>
                    <div className="adm-muted">
                      {item.category || 'Uncategorized'} · {item.platform || 'youtube'}
                    </div>
                  </div>
                  {item.featured && <span className="adm-badge"><Star size={12} /> Featured</span>}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="adm-card">
        <h2 className="adm-card-title" style={{ marginBottom: '0.9rem' }}>Quick Actions</h2>
        <div className="adm-row-actions">
          <Link to="/admin/portfolio" className="adm-btn adm-btn-ghost">
            <Film size={16} /> Manage Portfolio
          </Link>
          <Link to="/admin/messages" className="adm-btn adm-btn-ghost">
            <MessageSquare size={16} /> Review Messages
          </Link>
          <Link to="/admin/settings" className="adm-btn adm-btn-ghost">
            <Settings size={16} /> Edit Site Settings
          </Link>
          <Link to="/dashboard" className="adm-btn adm-btn-ghost">
            <User size={16} /> Open Client Portal
          </Link>
        </div>
      </div>
    </AdminLayout>
  );
}