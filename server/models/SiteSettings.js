const mongoose = require('mongoose');

const siteSettingSchema = new mongoose.Schema(
  {
    siteName: { type: String, default: 'VJ VISUALS' },
    tagline: { type: String, default: 'Edit • Create • Inspire' },
    email: { type: String, default: '' },
    phone: { type: String, default: '' },
    whatsapp: { type: String, default: '' },
    address: { type: String, default: '' },
    instagram: { type: String, default: '' },
    youtube: { type: String, default: '' },
    heroTitle: { type: String, default: '' },
    heroSubtitle: { type: String, default: '' },
  },
  { timestamps: true, strict: false }
);

module.exports = mongoose.model('SiteSetting', siteSettingSchema);