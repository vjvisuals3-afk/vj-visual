const mongoose = require('mongoose');

const portfolioSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    category: { type: String, default: 'Video Editing', trim: true },
    description: { type: String, default: '' },
    imageUrl: { type: String, default: '' },
    videoUrl: { type: String, default: '' },
    thumbnailUrl: { type: String, default: '' },
    client: { type: String, default: '' },
    featured: { type: Boolean, default: false },
  },
  { timestamps: true, strict: false }
);

module.exports = mongoose.model('Portfolio', portfolioSchema);