import { useEffect, useState } from 'react';
import { Check, Trash2, Mail, Phone, MessageSquare } from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';
import {
  getContactMessages,
  markMessageRead,
  deleteContactMessage,
} from '../../services/api';

const normalizeList = (res) => {
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res?.data?.data)) return res.data.data;
  if (Array.isArray(res?.data?.messages)) return res.data.messages;
  return [];
};

export default function Messages() {
  const [messages, setMessages] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const loadMessages = async () => {
    setLoading(true);
    try {
      const res = await getContactMessages();
      setMessages(normalizeList(res));
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Failed to load contact messages.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMessages();
  }, []);

  const handleMarkRead = async (msg) => {
    const id = msg._id || msg.id;
    try {
      await markMessageRead(id);
      setMessages((prev) =>
        prev.map((m) => ((m._id || m.id) === id ? { ...m, isRead: true, read: true } : m))
      );
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Could not mark message as read.',
      });
    }
  };

  const handleDelete = async (msg) => {
    if (!window.confirm(`Delete inquiry from ${msg.name || 'this sender'}?`)) return;
    const id = msg._id || msg.id;
    try {
      await deleteContactMessage(id);
      setMessages((prev) => prev.filter((m) => (m._id || m.id) !== id));
      setFeedback({ type: 'success', text: 'Message deleted.' });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Could not delete message.',
      });
    }
  };

  const visible = messages.filter((m) =>
    filter === 'unread' ? !(m.isRead ?? m.read) : true
  );

  return (
    <AdminLayout
      title="Client Inquiries"
      subtitle="Review and manage contact form submissions"
      actions={
        <div className="adm-row-actions">
          <button
            type="button"
            className={`adm-btn adm-btn-sm ${filter === 'all' ? 'adm-btn-gold' : 'adm-btn-ghost'}`}
            onClick={() => setFilter('all')}
          >
            All ({messages.length})
          </button>
          <button
            type="button"
            className={`adm-btn adm-btn-sm ${filter === 'unread' ? 'adm-btn-gold' : 'adm-btn-ghost'}`}
            onClick={() => setFilter('unread')}
          >
            Unread ({messages.filter((m) => !(m.isRead ?? m.read)).length})
          </button>
        </div>
      }
    >
      {feedback.text && (
        <div className={`adm-alert ${feedback.type === 'error' ? 'adm-alert-error' : 'adm-alert-success'}`}>
          {feedback.text}
        </div>
      )}

      <div className="adm-card">
        {loading ? (
          <div className="adm-empty">Loading messages...</div>
        ) : visible.length === 0 ? (
          <div className="adm-empty">
            <MessageSquare size={28} style={{ margin: '0 auto 0.5rem', opacity: 0.5 }} />
            <div>No messages in this view.</div>
          </div>
        ) : (
          <div className="adm-list">
            {visible.map((msg) => {
              const isRead = Boolean(msg.isRead ?? msg.read);
              return (
                <div key={msg._id || msg.id} className="adm-list-item">
                  <div style={{ flex: 1, minWidth: '240px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                      <strong style={{ fontSize: '1rem' }}>{msg.name || 'Unnamed sender'}</strong>
                      <span className={`adm-badge ${isRead ? 'adm-badge-muted' : ''}`}>
                        {isRead ? 'Read' : 'New'}
                      </span>
                      {(msg.service || msg.subject) && (
                        <span className="adm-badge adm-badge-muted">{msg.service || msg.subject}</span>
                      )}
                    </div>

                    <div className="adm-row-actions adm-muted" style={{ marginTop: '0.35rem', gap: '1rem' }}>
                      {msg.email && (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                          <Mail size={13} /> {msg.email}
                        </span>
                      )}
                      {msg.phone && (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                          <Phone size={13} /> {msg.phone}
                        </span>
                      )}
                      {msg.createdAt && (
                        <span>{new Date(msg.createdAt).toLocaleString()}</span>
                      )}
                    </div>

                    <p style={{ marginTop: '0.7rem', lineHeight: 1.55, whiteSpace: 'pre-wrap' }}>
                      {msg.message}
                    </p>
                  </div>

                  <div className="adm-row-actions">
                    {msg.email && (
                      <a
                        href={`mailto:${msg.email}`}
                        className="adm-btn adm-btn-ghost adm-btn-sm"
                      >
                        Reply
                      </a>
                    )}
                    {!isRead && (
                      <button
                        type="button"
                        className="adm-btn adm-btn-gold adm-btn-sm"
                        onClick={() => handleMarkRead(msg)}
                      >
                        <Check size={13} /> Mark Read
                      </button>
                    )}
                    <button
                      type="button"
                      className="adm-btn adm-btn-danger adm-btn-sm"
                      onClick={() => handleDelete(msg)}
                    >
                      <Trash2 size={13} /> Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}