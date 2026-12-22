import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Star, ExternalLink, X, Search } from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';
import {
  getPortfolio,
  createPortfolioItem,
  updatePortfolioItem,
  deletePortfolioItem,
} from '../../services/api';

const emptyForm = {
  title: '',
  category: 'Video Editing',
  platform: 'youtube',
  videoUrl: '',
  description: '',
  featured: false,
};

const normalizeList = (res) => {
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res?.data?.data)) return res.data.data;
  if (Array.isArray(res?.data?.items)) return res.data.items;
  return [];
};

export default function ManagePortfolio() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [query, setQuery] = useState('');
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const loadItems = async () => {
    setLoading(true);
    try {
      const res = await getPortfolio();
      setItems(normalizeList(res));
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Failed to load portfolio items.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadItems();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setFeedback({ type: '', text: '' });
    setShowForm(true);
  };

  const openEdit = (item) => {
    setEditingId(item._id || item.id);
    setForm({
      title: item.title || '',
      category: item.category || 'Video Editing',
      platform: item.platform || 'youtube',
      videoUrl: item.videoUrl || '',
      description: item.description || '',
      featured: Boolean(item.featured),
    });
    setFeedback({ type: '', text: '' });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback({ type: '', text: '' });
    try {
      if (editingId) {
        await updatePortfolioItem(editingId, form);
        setFeedback({ type: 'success', text: 'Portfolio item updated.' });
      } else {
        await createPortfolioItem(form);
        setFeedback({ type: 'success', text: 'Portfolio item created.' });
      }
      setShowForm(false);
      setEditingId(null);
      setForm(emptyForm);
      await loadItems();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Could not save portfolio item.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleToggleFeatured = async (item) => {
    const id = item._id || item.id;
    try {
      await updatePortfolioItem(id, { ...item, featured: !item.featured });
      setItems((prev) =>
        prev.map((p) => ((p._id || p.id) === id ? { ...p, featured: !p.featured } : p))
      );
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Could not update featured status.',
      });
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete "${item.title}"?`)) return;
    const id = item._id || item.id;
    try {
      await deletePortfolioItem(id);
      setItems((prev) => prev.filter((p) => (p._id || p.id) !== id));
      setFeedback({ type: 'success', text: 'Item deleted.' });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Could not delete item.',
      });
    }
  };

  const filtered = items.filter((i) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      (i.title || '').toLowerCase().includes(q) ||
      (i.category || '').toLowerCase().includes(q) ||
      (i.platform || '').toLowerCase().includes(q)
    );
  });

  return (
    <AdminLayout
      title="Manage Portfolio"
      subtitle="Add, edit, feature, or remove client work"
      actions={
        <button type="button" className="adm-btn adm-btn-gold adm-btn-sm" onClick={openCreate}>
          <Plus size={16} /> Add Project
        </button>
      }
    >
      {feedback.text && (
        <div className={`adm-alert ${feedback.type === 'error' ? 'adm-alert-error' : 'adm-alert-success'}`}>
          {feedback.text}
        </div>
      )}

      {showForm && (
        <div className="adm-card">
          <div className="adm-card-head">
            <h2 className="adm-card-title">{editingId ? 'Edit Project' : 'New Project'}</h2>
            <button type="button" className="adm-btn adm-btn-ghost adm-btn-sm" onClick={() => setShowForm(false)}>
              <X size={15} /> Cancel
            </button>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="adm-form-grid">
              <div className="adm-field">
                <label htmlFor="p-title">Title</label>
                <input
                  id="p-title"
                  className="adm-input"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  required
                />
              </div>

              <div className="adm-field">
                <label htmlFor="p-category">Category</label>
                <input
                  id="p-category"
                  list="vj-categories"
                  className="adm-input"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  required
                />
                <datalist id="vj-categories">
                  <option value="Video Editing" />
                  <option value="Reels & Short-Form" />
                  <option value="Color Grading" />
                  <option value="Photo Editing" />
                  <option value="Graphic Design" />
                  <option value="Motion Graphics" />
                  <option value="Commercial" />
                </datalist>
              </div>

              <div className="adm-field">
                <label htmlFor="p-platform">Platform</label>
                <select
                  id="p-platform"
                  className="adm-select"
                  value={form.platform}
                  onChange={(e) => setForm({ ...form, platform: e.target.value })}
                >
                  <option value="youtube">YouTube</option>
                  <option value="instagram">Instagram</option>
                </select>
              </div>

              <div className="adm-field">
                <label htmlFor="p-url">Video / Post URL</label>
                <input
                  id="p-url"
                  type="url"
                  className="adm-input"
                  placeholder="https://youtube.com/watch?v=..."
                  value={form.videoUrl}
                  onChange={(e) => setForm({ ...form, videoUrl: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="adm-field">
              <label htmlFor="p-desc">Description (optional)</label>
              <textarea
                id="p-desc"
                className="adm-textarea"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>

            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.15rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => setForm({ ...form, featured: e.target.checked })}
              />
              <span>Show on Home page Featured Work</span>
            </label>

            <div className="adm-row-actions">
              <button type="submit" className="adm-btn adm-btn-gold" disabled={saving}>
                {saving ? 'Saving...' : editingId ? 'Update Project' : 'Create Project'}
              </button>
              <button type="button" className="adm-btn adm-btn-ghost" onClick={() => setShowForm(false)}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="adm-card">
        <div className="adm-card-head">
          <h2 className="adm-card-title">All Projects ({filtered.length})</h2>
          <div className="adm-input-wrap" style={{ maxWidth: '280px', width: '100%' }}>
            <Search size={15} className="adm-input-icon" />
            <input
              className="adm-input"
              placeholder="Search title or category..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <div className="adm-empty">Loading portfolio...</div>
        ) : filtered.length === 0 ? (
          <div className="adm-empty">No portfolio items found.</div>
        ) : (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Platform</th>
                  <th>Featured</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => (
                  <tr key={item._id || item.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{item.title}</div>
                      {item.videoUrl && (
                        <a
                          href={item.videoUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="adm-muted"
                          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}
                        >
                          Open link <ExternalLink size={12} />
                        </a>
                      )}
                    </td>
                    <td>{item.category || '—'}</td>
                    <td style={{ textTransform: 'capitalize' }}>{item.platform || 'youtube'}</td>
                    <td>
                      <button
                        type="button"
                        className={`adm-btn adm-btn-sm ${item.featured ? 'adm-btn-gold' : 'adm-btn-ghost'}`}
                        onClick={() => handleToggleFeatured(item)}
                      >
                        <Star size={13} /> {item.featured ? 'Featured' : 'Set'}
                      </button>
                    </td>
                    <td>
                      <div className="adm-row-actions">
                        <button type="button" className="adm-btn adm-btn-ghost adm-btn-sm" onClick={() => openEdit(item)}>
                          <Pencil size={13} /> Edit
                        </button>
                        <button type="button" className="adm-btn adm-btn-danger adm-btn-sm" onClick={() => handleDelete(item)}>
                          <Trash2 size={13} /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}