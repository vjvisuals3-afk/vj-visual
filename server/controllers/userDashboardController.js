const {
  ClientProject,
  MediaUpload,
  EditRequest,
  Activity,
} = require('../models/UserDashboardModels');

// GET /api/user/dashboard
exports.getDashboardSummary = async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;
    const search = (req.query.q || '').trim();
    const projectFilter = { userId };

    if (search) {
      projectFilter.title = { $regex: search, $options: 'i' };
    }

    const [
      projectsCount,
      uploadsCount,
      requestsCount,
      completedCount,
      recentProjects,
      recentActivity,
      unreadNotifications,
    ] = await Promise.all([
      ClientProject.countDocuments({ userId }),
      MediaUpload.countDocuments({ userId }),
      EditRequest.countDocuments({ userId }),
      ClientProject.countDocuments({ userId, status: 'completed' }),
      ClientProject.find(projectFilter).sort({ createdAt: -1 }).limit(6),
      Activity.find({ userId }).sort({ createdAt: -1 }).limit(6),
      Activity.countDocuments({ userId, isRead: false }),
    ]);

    res.json({
      stats: {
        projects: projectsCount,
        uploads: uploadsCount,
        requests: requestsCount,
        completed: completedCount,
      },
      recentProjects,
      recentActivity,
      unreadNotifications,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load dashboard data', error: error.message });
  }
};

// POST /api/user/uploads
exports.createUpload = async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;
    const { title, fileUrl, fileType } = req.body;

    const upload = await MediaUpload.create({ userId, title, fileUrl, fileType });
    await Activity.create({ userId, type: 'upload', title: `Uploaded new media: ${title}` });

    res.status(201).json(upload);
  } catch (error) {
    res.status(400).json({ message: 'Failed to save upload', error: error.message });
  }
};

// POST /api/user/requests
exports.createEditRequest = async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;
    const { serviceType, projectTitle, instructions, mediaUrl } = req.body;

    const request = await EditRequest.create({
      userId,
      serviceType,
      projectTitle,
      instructions,
      mediaUrl,
    });

    await Activity.create({
      userId,
      type: 'message',
      title: `Requested ${serviceType} for ${projectTitle}`,
    });

    res.status(201).json(request);
  } catch (error) {
    res.status(400).json({ message: 'Failed to submit edit request', error: error.message });
  }
};

// PATCH /api/user/notifications/read
exports.markNotificationsRead = async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;
    await Activity.updateMany({ userId, isRead: false }, { $set: { isRead: true } });
    res.json({ ok: true });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update notifications' });
  }
};