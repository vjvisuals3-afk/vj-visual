import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';
import { getSettings, updateSettings } from '../../services/api';

const initialForm = {
  siteName: 'VJ VISUALS',
  tagline: '',
  whatsappNumber: '',
  email: '',
  instagramUrl: '',
  youtubeUrl: '',
  aboutText: '',
};

export default function EditSettings({ onSettingsUpdated }) {
  const [rawSettings, setRawSettings] = useState({});
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  useEffect(() => {
    getSettings()
      .then((res) => {
        const data = res.data?.data || res.data || {};
        setRawSettings(data);
        setForm({
          siteName: data.siteName || 'VJ VISUALS',
          tagline: data.tagline || '',
          whatsappNumber: data.whatsappNumber || '',
          email: data.email || '',
          instagramUrl: data.instagramUrl || '',
          youtubeUrl: data.youtubeUrl || '',
          aboutText: data.aboutText || '',
        });
      })
      .catch(() => {
        setFeedback({ type: 'error', text: 'Could not load current site settings.' });
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback({ type: '', text: '' });
    try {
      const payload = { ...rawSettings, ...form };
      const res = await updateSettings(payload);
      const updated = res.data?.data || res.data || payload;
      setRawSettings(updated);
      onSettingsUpdated?.(updated);
      setFeedback({ type: 'success', text: 'Site settings saved.' });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Failed to update site settings.',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout
      title="Site Settings"
      subtitle="Update brand details, contact info, and social links"
    >
      {feedback.text && (
        <div className={`adm-alert ${feedback.type === 'error' ? 'adm-alert-error' : 'adm-alert-success'}`}>
          {feedback.text}
        </div>
      )}

      <div className="adm-card">
        {loading ? (
          <div className="adm-empty">Loading settings...</div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="adm-form-grid">
              <div className="adm-field">
                <label htmlFor="s-name">Site Name</label>
                <input
                  id="s-name"
                  className="adm-input"
                  value={form.siteName}
                  onChange={(e) => setForm({ ...form, siteName: e.target.value })}
                  required
                />
              </div>

              <div className="adm-field">
                <label htmlFor="s-tagline">Tagline</label>
                <input
                  id="s-tagline"
                  className="adm-input"
                  value={form.tagline}
                  onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                />
              </div>

              <div className="adm-field">
                <label htmlFor="s-wa">WhatsApp Number</label>
                <input
                  id="s-wa"
                  className="adm-input"
                  placeholder="919876543210"
                  value={form.whatsappNumber}
                  onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
                />
              </div>

              <div className="adm-field">
                <label htmlFor="s-email">Contact Email</label>
                <input
                  id="s-email"
                  type="email"
                  className="adm-input"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>

              <div className="adm-field">
                <label htmlFor="s-ig">Instagram URL</label>
                <input
                  id="s-ig"
                  type="url"
                  className="adm-input"
                  placeholder="https://instagram.com/..."
                  value={form.instagramUrl}
                  onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })}
                />
              </div>

              <div className="adm-field">
                <label htmlFor="s-yt">YouTube URL</label>
                <input
                  id="s-yt"
                  type="url"
                  className="adm-input"
                  placeholder="https://youtube.com/@..."
                  value={form.youtubeUrl}
                  onChange={(e) => setForm({ ...form, youtubeUrl: e.target.value })}
                />
              </div>
            </div>

            <div className="adm-field">
              <label htmlFor="s-about">About Bio</label>
              <textarea
                id="s-about"
                className="adm-textarea"
                value={form.aboutText}
                onChange={(e) => setForm({ ...form, aboutText: e.target.value })}
              />
            </div>

            <button type="submit" className="adm-btn adm-btn-gold" disabled={saving}>
              <Save size={16} /> {saving ? 'Saving...' : 'Save Settings'}
            </button>
          </form>
        )}
      </div>
    </AdminLayout>
  );
}