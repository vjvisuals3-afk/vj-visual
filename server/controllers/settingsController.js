const SiteSettings = require('../models/SiteSettings');

// @desc    Get site settings (creates default doc if none exists)
// @route   GET /api/settings
// @access  Public
const getSettings = async (req, res, next) => {
  try {
    let settings = await SiteSettings.findOne();
    if (!settings) {
      settings = await SiteSettings.create({});
    }
    res.json(settings);
  } catch (error) {
    next(error);
  }
};

// @desc    Update site settings
// @route   PUT /api/settings
// @access  Private (Admin)
const updateSettings = async (req, res, next) => {
  try {
    const { phone, whatsappNumber, instagramUrl, youtubeUrl, email } = req.body;

    let settings = await SiteSettings.findOne();
    if (!settings) {
      settings = await SiteSettings.create({
        phone,
        whatsappNumber,
        instagramUrl,
        youtubeUrl,
        email,
      });
    } else {
      settings.phone = phone ?? settings.phone;
      settings.whatsappNumber = whatsappNumber ?? settings.whatsappNumber;
      settings.instagramUrl = instagramUrl ?? settings.instagramUrl;
      settings.youtubeUrl = youtubeUrl ?? settings.youtubeUrl;
      settings.email = email ?? settings.email;
      await settings.save();
    }

    res.json(settings);
  } catch (error) {
    next(error);
  }
};

module.exports = { getSettings, updateSettings };