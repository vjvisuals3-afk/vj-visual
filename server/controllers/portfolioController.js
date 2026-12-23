const PortfolioItem = require('../models/PortfolioItem');
const Category = require('../models/Category');
const {
  persistUploadedFile,
  deleteStoredFile,
  cleanupRequestFiles,
} = require('../middleware/uploadMiddleware');

const escapeRegex = (str = '') => String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const parseBoolean = (value) => {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'string') return ['true', '1', 'yes', 'on'].includes(value.toLowerCase());
  return Boolean(value);
};

const resolveOrCreateCategory = async (rawCategory) => {
  const name = String(rawCategory || '').trim() || 'Uncategorized';
  const slug = Category.toSlug(name) || 'uncategorized';

  const category = await Category.findOneAndUpdate(
    { slug },
    { $setOnInsert: { name, slug, order: 0, isActive: true } },
    { upsert: true, new: true }
  );

  return category;
};

// @desc    Get all portfolio items (supports ?category=, ?mediaType=, ?featured=true)
// @route   GET /api/portfolio
// @access  Public
const getPortfolioItems = async (req, res, next) => {
  try {
    const filter = {};

    if (req.query.platform) {
      filter.platform = req.query.platform;
    }

    if (req.query.mediaType && ['image', 'video'].includes(req.query.mediaType)) {
      filter.mediaType = req.query.mediaType;
    }

    if (req.query.featured === 'true') {
      filter.featured = true;
    } else if (req.query.featured === 'false') {
      filter.featured = false;
    }

    if (req.query.category && req.query.category.toLowerCase() !== 'all') {
      const param = String(req.query.category).trim();
      const matchedCategory = await Category.findOne({
        $or: [
          { slug: param.toLowerCase() },
          { name: new RegExp(`^${escapeRegex(param)}$`, 'i') },
        ],
      }).lean();

      if (matchedCategory) {
        filter.$or = [
          { categoryId: matchedCategory._id },
          { category: new RegExp(`^${escapeRegex(matchedCategory.name)}$`, 'i') },
        ];
      } else {
        filter.category = new RegExp(`^${escapeRegex(param)}$`, 'i');
      }
    }

    const items = await PortfolioItem.find(filter).sort({ order: 1, createdAt: -1 });
    res.json(items);
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new portfolio item (multipart file upload or legacy link)
// @route   POST /api/portfolio
// @access  Private (Admin)
const createPortfolioItem = async (req, res, next) => {
  let savedMedia = null;
  let savedThumb = null;

  try {
    const { title, description, category, featured, order, client, platform, videoUrl, url } = req.body || {};
    const mediaFile = req.files?.media?.[0];
    const thumbFile = req.files?.thumbnail?.[0];

    if (!title || !String(title).trim()) {
      await cleanupRequestFiles(req.files);
      return res.status(400).json({ message: 'Title is required' });
    }

    const legacyLink = String(videoUrl || url || '').trim();
    if (!mediaFile && !legacyLink) {
      await cleanupRequestFiles(req.files);
      return res.status(400).json({ message: 'Please upload a video or image file' });
    }

    const catDoc = await resolveOrCreateCategory(category);

    let payload = {
      title: String(title).trim(),
      description: String(description || '').trim(),
      category: catDoc.name,
      categoryId: catDoc._id,
      client: String(client || '').trim(),
      featured: featured !== undefined ? parseBoolean(featured) : false,
      order: order !== undefined && Number.isFinite(Number(order)) ? Number(order) : 0,
    };

    if (mediaFile) {
      savedMedia = await persistUploadedFile(mediaFile);
      payload = {
        ...payload,
        mediaType: savedMedia.mediaType,
        mediaUrl: savedMedia.url,
        imageUrl: savedMedia.mediaType === 'image' ? savedMedia.url : '',
        videoUrl: savedMedia.mediaType === 'video' ? savedMedia.url : '',
        storageType: savedMedia.storageType,
        storageKey: savedMedia.storageKey,
        platform: savedMedia.mediaType,
      };
    } else {
      payload = {
        ...payload,
        mediaType: 'video',
        mediaUrl: legacyLink,
        videoUrl: legacyLink,
        storageType: 'link',
        storageKey: '',
        platform: String(platform || '').trim(),
      };
    }

    if (thumbFile) {
      savedThumb = await persistUploadedFile(thumbFile);
      payload.thumbnailUrl = savedThumb.url;
      payload.thumbnailStorageType = savedThumb.storageType;
      payload.thumbnailStorageKey = savedThumb.storageKey;
    }

    const item = await PortfolioItem.create(payload);
    res.status(201).json(item);
  } catch (error) {
    await cleanupRequestFiles(req.files);
    if (savedMedia) await deleteStoredFile(savedMedia);
    if (savedThumb) await deleteStoredFile({ ...savedThumb, mediaType: 'image' });
    next(error);
  }
};

// @desc    Update a portfolio item (files optional — edit metadata without re-uploading)
// @route   PUT /api/portfolio/:id
// @access  Private (Admin)
const updatePortfolioItem = async (req, res, next) => {
  let savedMedia = null;
  let savedThumb = null;

  try {
    const existing = await PortfolioItem.findById(req.params.id);
    if (!existing) {
      await cleanupRequestFiles(req.files);
      return res.status(404).json({ message: 'Portfolio item not found' });
    }

    const previousMedia = {
      storageType: existing.storageType,
      storageKey: existing.storageKey,
      mediaType: existing.mediaType,
    };
    const previousThumb = {
      storageType: existing.thumbnailStorageType || existing.storageType,
      storageKey: existing.thumbnailStorageKey,
      mediaType: 'image',
    };

    const { title, description, category, featured, order, client } = req.body || {};

    if (title !== undefined) {
      const cleanTitle = String(title).trim();
      if (!cleanTitle) {
        await cleanupRequestFiles(req.files);
        return res.status(400).json({ message: 'Title cannot be empty' });
      }
      existing.title = cleanTitle;
    }

    if (description !== undefined) existing.description = String(description || '').trim();
    if (client !== undefined) existing.client = String(client || '').trim();
    if (featured !== undefined) existing.featured = parseBoolean(featured);
    if (order !== undefined && Number.isFinite(Number(order))) existing.order = Number(order);

    if (category !== undefined) {
      const catDoc = await resolveOrCreateCategory(category);
      existing.category = catDoc.name;
      existing.categoryId = catDoc._id;
    }

    const mediaFile = req.files?.media?.[0];
    const thumbFile = req.files?.thumbnail?.[0];

    if (mediaFile) {
      savedMedia = await persistUploadedFile(mediaFile);
      existing.mediaType = savedMedia.mediaType;
      existing.mediaUrl = savedMedia.url;
      existing.imageUrl = savedMedia.mediaType === 'image' ? savedMedia.url : '';
      existing.videoUrl = savedMedia.mediaType === 'video' ? savedMedia.url : '';
      existing.storageType = savedMedia.storageType;
      existing.storageKey = savedMedia.storageKey;
      existing.platform = savedMedia.mediaType;
    }

    if (thumbFile) {
      savedThumb = await persistUploadedFile(thumbFile);
      existing.thumbnailUrl = savedThumb.url;
      existing.thumbnailStorageType = savedThumb.storageType;
      existing.thumbnailStorageKey = savedThumb.storageKey;
    }

    await existing.save();

    if (savedMedia && previousMedia.storageKey) {
      await deleteStoredFile(previousMedia);
    }
    if (savedThumb && previousThumb.storageKey) {
      await deleteStoredFile(previousThumb);
    }

    res.json(existing);
  } catch (error) {
    await cleanupRequestFiles(req.files);
    if (savedMedia) await deleteStoredFile(savedMedia);
    if (savedThumb) await deleteStoredFile({ ...savedThumb, mediaType: 'image' });
    next(error);
  }
};

// @desc    Delete a portfolio item and remove stored files
// @route   DELETE /api/portfolio/:id
// @access  Private (Admin)
const deletePortfolioItem = async (req, res, next) => {
  try {
    const item = await PortfolioItem.findByIdAndDelete(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Portfolio item not found' });
    }

    if (item.storageKey) {
      await deleteStoredFile({
        storageType: item.storageType,
        storageKey: item.storageKey,
        mediaType: item.mediaType,
      });
    }

    if (item.thumbnailStorageKey) {
      await deleteStoredFile({
        storageType: item.thumbnailStorageType || item.storageType,
        storageKey: item.thumbnailStorageKey,
        mediaType: 'image',
      });
    }

    res.json({ message: 'Portfolio item deleted' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPortfolioItems,
  createPortfolioItem,
  updatePortfolioItem,
  deletePortfolioItem,
};
