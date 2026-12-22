const mongoose = require('mongoose');

const clientProjectSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true },
    category: { type: String, default: 'Video' },
    thumbnailUrl: { type: String, default: '' },
    mediaUrl: { type: String, default: '' },
    status: { type: String, enum: ['in_progress', 'completed'], default: 'in_progress' },
  },
  { timestamps: true }
);

const mediaUploadSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true },
    fileUrl: { type: String, required: true },
    fileType: { type: String, default: 'video' },
  },
  { timestamps: true }
);

const editRequestSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    serviceType: {
      type: String,
      enum: ['Video Editing', 'Photo Editing', 'Graphic Design', 'Motion Graphics'],
      required: true,
    },
    projectTitle: { type: String, required: true, trim: true },
    instructions: { type: String, default: '' },
    mediaUrl: { type: String, default: '' },
    status: { type: String, enum: ['pending', 'in_progress', 'completed'], default: 'pending' },
    rating: { type: Number, min: 1, max: 5 },
  },
  { timestamps: true }
);

const activitySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    type: { type: String, enum: ['upload', 'completed', 'rating', 'message'], required: true },
    title: { type: String, required: true },
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = {
  ClientProject: mongoose.model('ClientProject', clientProjectSchema),
  MediaUpload: mongoose.model('MediaUpload', mediaUploadSchema),
  EditRequest: mongoose.model('EditRequest', editRequestSchema),
  Activity: mongoose.model('Activity', activitySchema),
};