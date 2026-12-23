const mongoose = require('mongoose');

const portfolioSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Title is required'], trim: true },
    category: { type: String, default: 'Uncategorized', trim: true },
    categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', default: null },
    description: { type: String, default: '', trim: true },
    mediaType: { type: String, enum: ['image', 'video'], default: 'video' },
    mediaUrl: { type: String, default: '', trim: true },
    imageUrl: { type: String, default: '', trim: true },
    videoUrl: { type: String, default: '', trim: true },
    thumbnailUrl: { type: String, default: '', trim: true },
    storageType: { type: String, enum: ['local', 'cloudinary', 'link'], default: 'link' },
    storageKey: { type: String, default: '' },
    thumbnailStorageType: { type: String, enum: ['local', 'cloudinary', 'link', ''], default: '' },
    thumbnailStorageKey: { type: String, default: '' },
    platform: { type: String, default: '', trim: true },
    client: { type: String, default: '', trim: true },
    featured: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
  },
  { timestamps: true, strict: false }
);

module.exports = mongoose.model('Portfolio', portfolioSchema);
