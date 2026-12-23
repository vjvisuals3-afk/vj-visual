import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Folder, UploadCloud, FileText, CheckCircle2, ArrowRight, Clock } from 'lucide-react';
import UserLayout from '../../components/user/UserLayout';
import VideoCard from '../../components/VideoCard';
import VideoModal from '../../components/VideoModal';
import {
  getPortfolio,
  getUserDashboard,
  markUserNotificationsRead,
} from '../../services/api';

const readStoredUser = () => {
  try {
    const raw = localStorage.getItem('user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export default function UserDashboard() {
  const [user] = useState(readStoredUser);
  const [searchQuery, setSearchQuery] = useState('');
  const [stats, setStats] = useState({ projects: 0, uploads: 0, requests: 0, completed: 0 });
  const [recentProjects, setRecentProjects] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [activeMedia, setActiveMedia] = useState(null);

  useEffect(() => {
    let active = true;
    const customerToken = localStorage.getItem('token');

    const loadDashboard = async () => {
      setLoading(true);
      try {
        if (customerToken) {
          const res = await getUserDashboard(searchQuery.trim());
          if (!active) return;
          const data = res.data || {};
          setStats(data.stats || { projects: 0, uploads: 0, requests: 0, completed: 0 });
          setRecentProjects(Array.isArray(data.recentProjects) ? data.recentProjects : []);
          setRecentActivity(Array.isArray(data.recentActivity) ? data.recentActivity : []);
          setUnreadCount(Number(data.unreadNotifications || 0));
          return;
        }
      } catch {
        // Fall through to public portfolio preview if user dashboard API is unavailable
      }

      try {
        const res = await getPortfolio();
        if (!active) return;
        const list = Array.isArray(res.data)
          ? res.data
          : res.data?.data || res.data?.items || [];
        const q = searchQuery.trim().toLowerCase();
        const filtered = q
          ? list.filter(
              (item) =>
                (item.title || '').toLowerCase().includes(q) ||
                (item.category || '').toLowerCase().includes(q)
            )
          : list;
        setRecentProjects(filtered.slice(0, 6));
      } catch {
        if (active) setRecentProjects([]);
      } finally {
        if (active) setLoading(false);
      }
    };

    loadDashboard().finally(() => {
      if (active) setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [searchQuery]);

  const handleClearNotifications = async () => {
    if (!unreadCount) return;
    try {
      await markUserNotificationsRead();
      setUnreadCount(0);
    } catch {
      // Keep current unread count if request fails
    }
  };

  return (
    <UserLayout
      user={user}
      unreadCount={unreadCount}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      onClearNotifications={handleClearNotifications}
    >
      <section className="vj-hero">
        <div>
          <h1>Welcome back{user?.name ? `, ${user.name}` : ''}</h1>
          <p>Review your recent edits, watch deliverables, or start a new project request.</p>
          <Link to="/contact" className="vj-btn-gold">
            Book a New Edit <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      <section className="vj-stats-grid">
        <div className="vj-stat-card">
          <div className="vj-stat-left">
            <Folder size={22} color="#D4AF37" />
            <div>
              <div className="vj-stat-num">{stats.projects || recentProjects.length}</div>
              <div className="vj-stat-label">Projects</div>
            </div>
          </div>
        </div>

        <div className="vj-stat-card">
          <div className="vj-stat-left">
            <UploadCloud size={22} color="#D4AF37" />
            <div>
              <div className="vj-stat-num">{stats.uploads}</div>
              <div className="vj-stat-label">Uploads</div>
            </div>
          </div>
        </div>

        <div className="vj-stat-card">
          <div className="vj-stat-left">
            <FileText size={22} color="#D4AF37" />
            <div>
              <div className="vj-stat-num">{stats.requests}</div>
              <div className="vj-stat-label">Requests</div>
            </div>
          </div>
        </div>

        <div className="vj-stat-card">
          <div className="vj-stat-left">
            <CheckCircle2 size={22} color="#D4AF37" />
            <div>
              <div className="vj-stat-num">{stats.completed}</div>
              <div className="vj-stat-label">Completed</div>
            </div>
          </div>
        </div>
      </section>

      <section className="vj-card">
        <div className="vj-card-header">
          <h2 className="vj-card-title">My Recent Projects</h2>
          <Link to="/portfolio" className="vj-link-gold">
            View All <ArrowRight size={14} />
          </Link>
        </div>

        {loading ? (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Loading projects...</p>
        ) : recentProjects.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            No projects found yet.
          </p>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 260px), 1fr))',
              gap: '1.15rem',
            }}
          >
            {recentProjects.map((project) => (
              <VideoCard
                key={project._id || project.id}
                title={project.title}
                category={project.category}
                mediaType={project.mediaType}
                storageType={project.storageType}
                mediaUrl={project.mediaUrl}
                videoUrl={project.videoUrl}
                imageUrl={project.imageUrl}
                thumbnailUrl={project.thumbnailUrl}
                platform={project.platform}
                featured={project.featured}
                compact
                onWatch={setActiveMedia}
              />
            ))}
          </div>
        )}
      </section>

      {recentActivity.length > 0 && (
        <section className="vj-card">
          <div className="vj-card-header">
            <h2 className="vj-card-title">Recent Activity</h2>
          </div>
          <div className="vj-activity-list">
            {recentActivity.map((entry) => (
              <div key={entry._id || entry.id} className="vj-activity-item">
                <div className="vj-activity-icon">
                  <Clock size={15} />
                </div>
                <div>
                  <div style={{ fontSize: '0.9rem' }}>{entry.title}</div>
                  {entry.createdAt && (
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      {new Date(entry.createdAt).toLocaleDateString()}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <VideoModal
        item={activeMedia}
        isOpen={Boolean(activeMedia)}
        onClose={() => setActiveMedia(null)}
      />
    </UserLayout>
  );
}
