import { useState } from 'react';
import { Send } from 'lucide-react';
import { submitContactMessage } from '../services/api';
import SocialLinks from '../components/SocialLinks';

const Contact = ({ settings = {} }) => {
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' });
  const [status, setStatus] = useState({ type: '', text: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setStatus({ type: '', text: '' });

    try {
      await submitContactMessage(form);
      setStatus({ type: 'success', text: 'Message sent! We will get back to you soon.' });
      setForm({ name: '', email: '', phone: '', message: '' });
    } catch (err) {
      setStatus({
        type: 'error',
        text: err.response?.data?.message || 'Failed to send message. Please try again.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="section">
      <div className="container" style={{ maxWidth: '720px' }}>
        <h1 className="section-title">Contact Us</h1>
        <p className="section-subtitle">
          Have a project in mind? Fill out the form below and we will reach out shortly.
        </p>

        <div className="card">
          {status.text && (
            <div className={status.type === 'success' ? 'alert-success' : 'alert-error'}>
              {status.text}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="name">Name *</label>
              <input
                id="name"
                name="name"
                className="input"
                value={form.name}
                onChange={handleChange}
                required
                placeholder="Your name"
              />
            </div>

            <div className="form-group">
              <label htmlFor="email">Email *</label>
              <input
                id="email"
                name="email"
                type="email"
                className="input"
                value={form.email}
                onChange={handleChange}
                required
                placeholder="you@example.com"
              />
            </div>

            <div className="form-group">
              <label htmlFor="phone">Phone / WhatsApp (Optional)</label>
              <input
                id="phone"
                name="phone"
                className="input"
                value={form.phone}
                onChange={handleChange}
                placeholder="+91 98765 43210"
              />
            </div>

            <div className="form-group">
              <label htmlFor="message">Project Details *</label>
              <textarea
                id="message"
                name="message"
                className="textarea"
                value={form.message}
                onChange={handleChange}
                required
                placeholder="Tell us about your video, style, and deadline..."
              />
            </div>

            <button type="submit" className="btn btn-gold" disabled={submitting} style={{ width: '100%' }}>
              <Send size={18} />
              {submitting ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        </div>

        <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'center' }}>
          <SocialLinks settings={settings} />
        </div>
      </div>
    </section>
  );
};

export default Contact;