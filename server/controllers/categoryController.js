const Category = require('../models/Category');
const PortfolioItem = require('../models/PortfolioItem');

const seedCategoriesFromPortfolioIfEmpty = async () => {
  const existingCount = await Category.countDocuments();
  if (existingCount > 0) return;

  const distinctNames = await PortfolioItem.distinct('category');
  const validNames = distinctNames
    .map((n) => String(n || '').trim())
    .filter(Boolean);

  if (validNames.length === 0) return;

  for (let i = 0; i < validNames.length; i += 1) {
    const name = validNames[i];
    const slug = Category.toSlug(name);
    if (!slug) continue;

    const category = await Category.findOneAndUpdate(
      { slug },
      { $setOnInsert: { name, slug, order: i, isActive: true } },
      { upsert: true, new: true }
    );

    await PortfolioItem.updateMany(
      { category: name },
      { $set: { categoryId: category._id } }
    );
  }
};

// @desc    Get active categories with portfolio item counts
// @route   GET /api/categories
// @access  Public
const getCategories = async (req, res, next) => {
  try {
    await seedCategoriesFromPortfolioIfEmpty();

    const includeInactive = req.query.all === 'true';
    const filter = includeInactive ? {} : { isActive: true };

    const [categories, counts] = await Promise.all([
      Category.find(filter).sort({ order: 1, name: 1 }).lean(),
      PortfolioItem.aggregate([
        {
          $group: {
            _id: { $toLower: { $ifNull: ['$category', ''] } },
            count: { $sum: 1 },
          },
        },
      ]),
    ]);

    const countMap = new Map(counts.map((c) => [c._id, c.count]));
    const result = categories.map((cat) => ({
      ...cat,
      itemCount: countMap.get(cat.name.toLowerCase()) || 0,
    }));

    res.json(result);
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new category
// @route   POST /api/categories
// @access  Private (Admin)
const createCategory = async (req, res, next) => {
  try {
    const rawName = String(req.body?.name || '').trim();
    if (!rawName) {
      return res.status(400).json({ message: 'Category name is required' });
    }

    const slug = Category.toSlug(rawName);
    if (!slug) {
      return res.status(400).json({ message: 'Category name must contain letters or numbers' });
    }

    const existing = await Category.findOne({ slug });
    if (existing) {
      return res.status(400).json({ message: `Category "${existing.name}" already exists` });
    }

    const order = Number.isFinite(Number(req.body?.order)) ? Number(req.body.order) : 0;
    const isActive = req.body?.isActive !== undefined ? Boolean(req.body.isActive) : true;

    const category = await Category.create({
      name: rawName,
      slug,
      order,
      isActive,
    });

    res.status(201).json({ ...category.toObject(), itemCount: 0 });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Category already exists' });
    }
    next(error);
  }
};

// @desc    Rename, reorder, or toggle a category (syncs linked portfolio items)
// @route   PUT /api/categories/:id
// @access  Private (Admin)
const updateCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    const previousName = category.name;

    if (req.body?.name !== undefined) {
      const nextName = String(req.body.name || '').trim();
      if (!nextName) {
        return res.status(400).json({ message: 'Category name cannot be empty' });
      }
      const nextSlug = Category.toSlug(nextName);
      if (!nextSlug) {
        return res.status(400).json({ message: 'Category name must contain letters or numbers' });
      }
      const conflict = await Category.findOne({
        slug: nextSlug,
        _id: { $ne: category._id },
      });
      if (conflict) {
        return res.status(400).json({ message: `Category "${conflict.name}" already exists` });
      }
      category.name = nextName;
      category.slug = nextSlug;
    }

    if (req.body?.order !== undefined && Number.isFinite(Number(req.body.order))) {
      category.order = Number(req.body.order);
    }

    if (req.body?.isActive !== undefined) {
      category.isActive = Boolean(req.body.isActive);
    }

    await category.save();

    if (previousName !== category.name) {
      await PortfolioItem.updateMany(
        { $or: [{ categoryId: category._id }, { category: previousName }] },
        { $set: { category: category.name, categoryId: category._id } }
      );
    }

    const itemCount = await PortfolioItem.countDocuments({
      $or: [{ categoryId: category._id }, { category: category.name }],
    });

    res.json({ ...category.toObject(), itemCount });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Another category with that name already exists' });
    }
    next(error);
  }
};

// @desc    Delete a category safely (reassigns items to Uncategorized)
// @route   DELETE /api/categories/:id
// @access  Private (Admin)
const deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    const affectedCount = await PortfolioItem.countDocuments({
      $or: [{ categoryId: category._id }, { category: category.name }],
    });

    if (affectedCount > 0) {
      const targetName = String(req.body?.reassignTo || req.query?.reassignTo || 'Uncategorized').trim() || 'Uncategorized';
      const targetSlug = Category.toSlug(targetName) || 'uncategorized';

      let targetCategory = null;
      if (targetSlug !== category.slug) {
        targetCategory = await Category.findOneAndUpdate(
          { slug: targetSlug },
          { $setOnInsert: { name: targetName, slug: targetSlug, order: 999, isActive: true } },
          { upsert: true, new: true }
        );
      }

      await PortfolioItem.updateMany(
        { $or: [{ categoryId: category._id }, { category: category.name }] },
        {
          $set: {
            category: targetCategory ? targetCategory.name : 'Uncategorized',
            categoryId: targetCategory ? targetCategory._id : null,
          },
        }
      );
    }

    await category.deleteOne();
    res.json({
      message: 'Category deleted',
      reassignedCount: affectedCount,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
};
