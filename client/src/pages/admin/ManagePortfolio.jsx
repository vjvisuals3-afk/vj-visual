import { useEffect, useRef, useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  Star,
  X,
  Search,
  UploadCloud,
  Image as ImageIcon,
  FolderCog,
  Check,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';
import VideoCard from '../../components/VideoCard';
import VideoModal from '../../components/VideoModal';
import { resolveMediaUrl } from '../../utils/mediaUrl';
import {
  getPortfolio,
  createPortfolioItem,
  updatePortfolioItem,
  deletePortfolioItem,
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../../services/api';

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/quicktime'];
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const MAX_VIDEO_BYTES = 100 * 1024 * 1024;

const emptyForm = {
  title: '',
  category: '',
  description: '',
  featured: false,
};

const normalizeList = (res) => {
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res?.data?.data)) return res.data.data;
  if (Array.isArray(res?.data?.items)) return res.data.items;
  return [];
};

const formatFileSize = (bytes = 0) => {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  if (bytes >= 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${bytes} B`;
};

export default function ManagePortfolio() {
  const fileInputRef = useRef(null);
  const thumbInputRef = useRef(null);

  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const [mediaFile, setMediaFile] = useState(null);
  const [mediaPreview, setMediaPreview] = useState('');
  const [mediaPreviewType, setMediaPreviewType] = useState('');
  const [thumbFile, setThumbFile] = useState(null);
  const [thumbPreview, setThumbPreview] = useState('');
  const [dragging, setDragging] = useState(false);

  const [showNewCatInput, setShowNewCatInput] = useState(false);
  const [inlineCatName, setInlineCatName] = useState('');
  const [catBusy, setCatBusy] = useState(false);

  const [showCatManager, setShowCatManager] = useState(false);
  const [managerCatName, setManagerCatName] = useState('');
  const [editingCatId, setEditingCatId] = useState(null);
  const [editingCatName, setEditingCatName] = useState('');

  const [query, setQuery] = useState('');
  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [activeMedia, setActiveMedia] = useState(null);

  const loadAll = async () => {
    try {
      const [portRes, catRes] = await Promise.all([getPortfolio(), getCategories()]);
      setItems(normalizeList(portRes));
      setCategories(normalizeList(catRes));
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Failed to load portfolio data.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    Promise.all([getPortfolio(), getCategories()])
      .then(([portRes, catRes]) => {
        if (!active) return;
        setItems(normalizeList(portRes));
        setCategories(normalizeList(catRes));
      })
      .catch((err) => {
        if (!active) return;
        setFeedback({
          type: 'error',
          text: err.response?.data?.message || 'Failed to load portfolio data.',
        });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Revoke object URLs on change/unmount
  useEffect(() => {
    return () => {
      if (mediaPreview.startsWith('blob:')) URL.revokeObjectURL(mediaPreview);
    };
  }, [mediaPreview]);

  useEffect(() => {
    return () => {
      if (thumbPreview.startsWith('blob:')) URL.revokeObjectURL(thumbPreview);
    };
  }, [thumbPreview]);

  const resetFileSelections = () => {
    setMediaFile(null);
    setMediaPreview('');
    setMediaPreviewType('');
    setThumbFile(null);
    setThumbPreview('');
    setUploadProgress(0);
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (thumbInputRef.current) thumbInputRef.current.value = '';
  };

  const openCreate = () => {
    setEditingItem(null);
    setForm({
      ...emptyForm,
      category: categories[0]?.name || '',
    });
    resetFileSelections();
    setShowNewCatInput(false);
    setInlineCatName('');
    setFeedback({ type: '', text: '' });
    setShowForm(true);
  };

  const openEdit = (item) => {
    setEditingItem(item);
    setForm({
      title: item.title || '',
      category: item.category || '',
      description: item.description || '',
      featured: Boolean(item.featured),
    });
    resetFileSelections();
    setMediaPreviewType(item.mediaType || (item.imageUrl && !item.videoUrl ? 'image' : 'video'));
    setMediaPreview(resolveMediaUrl(item.mediaUrl || item.videoUrl || item.imageUrl || ''));
    setThumbPreview(resolveMediaUrl(item.thumbnailUrl || ''));
    setShowNewCatInput(false);
    setInlineCatName('');
    setFeedback({ type: '', text: '' });
    setShowForm(true);
  };

  const handleSelectMediaFile = (file) => {
    if (!file) return;
    setFeedback({ type: '', text: '' });

    const isImg = IMAGE_TYPES.includes(file.type);
    const isVid = VIDEO_TYPES.includes(file.type);

    if (!isImg && !isVid) {
      setFeedback({
        type: 'error',
        text: 'Unsupported file format. Please select JPEG, PNG, WebP images or MP4, WebM, MOV videos.',
      });
      return;
    }

    if (isImg && file.size > MAX_IMAGE_BYTES) {
      setFeedback({ type: 'error', text: 'Image file must be 10 MB or smaller.' });
      return;
    }

    if (isVid && file.size > MAX_VIDEO_BYTES) {
      setFeedback({ type: 'error', text: 'Video file must be 100 MB or smaller.' });
      return;
    }

    setMediaFile(file);
    setMediaPreviewType(isImg ? 'image' : 'video');
    setMediaPreview(URL.createObjectURL(file));
    if (isImg) {
      setThumbFile(null);
      setThumbPreview('');
    }
  };

  const handleSelectThumbFile = (file) => {
    if (!file) return;
    if (!IMAGE_TYPES.includes(file.type)) {
      setFeedback({ type: 'error', text: 'Thumbnail must be a JPEG, PNG, or WebP image.' });
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setFeedback({ type: 'error', text: 'Thumbnail image must be 10 MB or smaller.' });
      return;
    }
    setFeedback({ type: '', text: '' });
    setThumbFile(file);
    setThumbPreview(URL.createObjectURL(file));
  };

  const handleCreateCategoryInline = async () => {
    const clean = inlineCatName.trim();
    if (!clean) return;
    setCatBusy(true);
    setFeedback({ type: '', text: '' });
    try {
      const res = await createCategory({ name: clean });
      const created = res.data;
      setCategories((prev) => [...prev, created]);
      setForm((prev) => ({ ...prev, category: created.name }));
      setInlineCatName('');
      setShowNewCatInput(false);
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Could not create category.',
      });
    } finally {
      setCatBusy(false);
    }
  };

  const handleAddCategoryManager = async (e) => {
    e.preventDefault();
    const clean = managerCatName.trim();
    if (!clean) return;
    setCatBusy(true);
    setFeedback({ type: '', text: '' });
    try {
      await createCategory({ name: clean });
      setManagerCatName('');
      await loadAll();
      setFeedback({ type: 'success', text: `Category "${clean}" added.` });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Could not create category.',
      });
    } finally {
      setCatBusy(false);
    }
  };

  const handleRenameCategory = async (catId) => {
    const clean = editingCatName.trim();
    if (!clean) return;
    setCatBusy(true);
    setFeedback({ type: '', text: '' });
    try {
      await updateCategory(catId, { name: clean });
      setEditingCatId(null);
      setEditingCatName('');
      await loadAll();
      setFeedback({ type: 'success', text: `Category renamed to "${clean}".` });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Could not rename category.',
      });
    } finally {
      setCatBusy(false);
    }
  };

  const handleDeleteCategory = async (cat) => {
    const msg =
      cat.itemCount > 0
        ? `Delete "${cat.name}"? ${cat.itemCount} item(s) will be moved to "Uncategorized".`
        : `Delete category "${cat.name}"?`;
    if (!window.confirm(msg)) return;
    setCatBusy(true);
    setFeedback({ type: '', text: '' });
    try {
      await deleteCategory(cat._id);
      await loadAll();
      setFeedback({ type: 'success', text: `Category "${cat.name}" deleted.` });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Could not delete category.',
      });
    } finally {
      setCatBusy(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', text: '' });

    if (!form.title.trim()) {
      setFeedback({ type: 'error', text: 'Project title is required.' });
      return;
    }

    if (!editingItem && !mediaFile) {
      setFeedback({ type: 'error', text: 'Please select a video or image file to upload.' });
      return;
    }

    const categoryToSave = form.category.trim() || 'Uncategorized';
    const formData = new FormData();
    formData.append('title', form.title.trim());
    formData.append('category', categoryToSave);
    formData.append('description', form.description.trim());
    formData.append('featured', String(form.featured));
    if (mediaFile) formData.append('media', mediaFile);
    if (thumbFile) formData.append('thumbnail', thumbFile);

    setSaving(true);
    setUploadProgress(0);

    const onProgress = (event) => {
      if (event.total) {
        setUploadProgress(Math.round((event.loaded * 100) / event.total));
      }
    };

    try {
      if (editingItem) {
        const id = editingItem._id || editingItem.id;
        await updatePortfolioItem(id, formData, onProgress);
        setFeedback({ type: 'success', text: 'Portfolio item updated.' });
      } else {
        await createPortfolioItem(formData, onProgress);
        setFeedback({ type: 'success', text: 'Project uploaded and published.' });
      }
      setShowForm(false);
      setEditingItem(null);
      setForm(emptyForm);
      resetFileSelections();
      await loadAll();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Upload failed. Please try again.',
      });
    } finally {
      setSaving(false);
      setUploadProgress(0);
    }
  };

  const handleToggleFeatured = async (item) => {
    const id = item._id || item.id;
    const formData = new FormData();
    formData.append('featured', String(!item.featured));
    try {
      await updatePortfolioItem(id, formData);
      setItems((prev) =>
        prev.map((p) => ((p._id || p.id) === id ? { ...p, featured: !p.featured } : p))
      );
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Could not update featured status.',
      });
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete "${item.title}" and its uploaded file?`)) return;
    const id = item._id || item.id;
    try {
      await deletePortfolioItem(id);
      setItems((prev) => prev.filter((p) => (p._id || p.id) !== id));
      await loadAll();
      setFeedback({ type: 'success', text: 'Project deleted.' });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Could not delete item.',
      });
    }
  };

  const filtered = items.filter((i) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      (i.title || '').toLowerCase().includes(q) ||
      (i.category || '').toLowerCase().includes(q) ||
      (i.mediaType || '').toLowerCase().includes(q)
    );
  });

  const isVideoSelected = mediaPreviewType === 'video';

  return (
    <AdminLayout
      title="Manage Portfolio"
      subtitle="Upload videos & images and manage custom categories"
      actions={
        <div className="adm-row-actions">
          <button
            type="button"
            className="adm-btn adm-btn-ghost adm-btn-sm"
            onClick={() => setShowCatManager((v) => !v)}
          >
            <FolderCog size={15} /> Categories ({categories.length})
            {showCatManager ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
          <button type="button" className="adm-btn adm-btn-gold adm-btn-sm" onClick={openCreate}>
            <Plus size={16} /> Upload Project
          </button>
        </div>
      }
    >
      {feedback.text && (
        <div className={`adm-alert ${feedback.type === 'error' ? 'adm-alert-error' : 'adm-alert-success'}`}>
          {feedback.text}
        </div>
      )}

      {/* Categories Manager */}
      {showCatManager && (
        <div className="adm-card">
          <div className="adm-card-head">
            <h2 className="adm-card-title">Manage Categories</h2>
          </div>

          <form onSubmit={handleAddCategoryManager} className="adm-cat-inline" style={{ maxWidth: '460px' }}>
            <input
              className="adm-input"
              placeholder="New category (e.g. Wedding Shoot, Birthday Shoot)"
              value={managerCatName}
              onChange={(e) => setManagerCatName(e.target.value)}
              disabled={catBusy}
              style={{ flex: 1 }}
            />
            <button type="submit" className="adm-btn adm-btn-gold adm-btn-sm" disabled={catBusy || !managerCatName.trim()}>
              <Plus size={14} /> Add
            </button>
          </form>

          {categories.length === 0 ? (
            <p className="adm-muted" style={{ marginTop: '0.85rem' }}>
              No categories yet. Add one above or create one while uploading a project.
            </p>
          ) : (
            <div className="adm-cat-list">
              {categories.map((cat) => (
                <div key={cat._id} className="adm-cat-item">
                  {editingCatId === cat._id ? (
                    <div style={{ display: 'flex', gap: '0.4rem', flex: 1, alignItems: 'center' }}>
                      <input
                        className="adm-input"
                        style={{ padding: '0.4rem 0.65rem', fontSize: '0.85rem' }}
                        value={editingCatName}
                        onChange={(e) => setEditingCatName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleRenameCategory(cat._id);
                          }
                          if (e.key === 'Escape') setEditingCatId(null);
                        }}
                      />
                      <button
                        type="button"
                        className="adm-btn adm-btn-gold adm-btn-sm"
                        onClick={() => handleRenameCategory(cat._id)}
                        disabled={catBusy}
                        aria-label="Save category name"
                      >
                        <Check size={13} />
                      </button>
                      <button
                        type="button"
                        className="adm-btn adm-btn-ghost adm-btn-sm"
                        onClick={() => setEditingCatId(null)}
                        aria-label="Cancel rename"
                      >
                        <X size={13} />
                      </button>
                    </div>
                  ) : (
                    <>
                      <div style={{ minWidth: 0 }}>
                        <div className="adm-cat-name">{cat.name}</div>
                        <div className="adm-cat-count">{cat.itemCount || 0} item(s)</div>
                      </div>
                      <div className="adm-row-actions">
                        <button
                          type="button"
                          className="adm-btn adm-btn-ghost adm-btn-sm"
                          onClick={() => {
                            setEditingCatId(cat._id);
                            setEditingCatName(cat.name);
                          }}
                          aria-label={`Rename ${cat.name}`}
                        >
                          <Pencil size={13} />
                        </button>
                        <button
                          type="button"
                          className="adm-btn adm-btn-danger adm-btn-sm"
                          onClick={() => handleDeleteCategory(cat)}
                          disabled={catBusy}
                          aria-label={`Delete ${cat.name}`}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Upload / Edit Form */}
      {showForm && (
        <div className="adm-card">
          <div className="adm-card-head">
            <h2 className="adm-card-title">
              {editingItem ? 'Edit Project' : 'Upload New Project'}
            </h2>
            <button
              type="button"
              className="adm-btn adm-btn-ghost adm-btn-sm"
              disabled={saving}
              onClick={() => {
                setShowForm(false);
                setEditingItem(null);
                resetFileSelections();
              }}
            >
              <X size={15} /> Cancel
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            {/* Drag & Drop File Upload */}
            <div className="adm-field">
              <label>
                {editingItem ? 'Replace Video or Image (optional)' : 'Upload Video or Image *'}
              </label>
              <div
                className={`adm-dropzone${dragging ? ' dragging' : ''}`}
                role="button"
                tabIndex={0}
                onClick={() => fileInputRef.current?.click()}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragging(false);
                  const dropped = e.dataTransfer.files?.[0];
                  handleSelectMediaFile(dropped);
                }}
              >
                <span className="adm-dropzone-icon">
                  <UploadCloud size={22} />
                </span>
                <span className="adm-dropzone-title">
                  {mediaFile
                    ? `Selected: ${mediaFile.name}`
                    : 'Drag & drop a video or image here, or click to browse'}
                </span>
                <span className="adm-dropzone-hint">
                  Images: JPEG, PNG, WebP (max 10 MB) • Videos: MP4, WebM, MOV (max 100 MB)
                </span>
                <input
                  ref={fileInputRef}
                  type="file"
                  hidden
                  accept="image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime"
                  onChange={(e) => handleSelectMediaFile(e.target.files?.[0])}
                />
              </div>

              {mediaPreview && (
                <>
                  <div className="adm-preview-box">
                    {mediaPreviewType === 'image' ? (
                      <img src={mediaPreview} alt="Upload preview" />
                    ) : mediaPreview.includes('youtube.com') || mediaPreview.includes('youtu.be') ? (
                      <div style={{ display: 'grid', placeItems: 'center', height: '100%', color: 'var(--adm-muted)', padding: '1rem', fontSize: '0.88rem' }}>
                        Existing legacy video link attached. Upload a new file above to replace it.
                      </div>
                    ) : (
                      <video src={mediaPreview} controls playsInline />
                    )}
                  </div>
                  <div className="adm-preview-meta">
                    <span>
                      {mediaFile
                        ? `${mediaFile.name} (${formatFileSize(mediaFile.size)})`
                        : 'Current uploaded media'}
                    </span>
                    {mediaFile && (
                      <button
                        type="button"
                        className="adm-btn adm-btn-ghost adm-btn-sm"
                        onClick={() => {
                          setMediaFile(null);
                          if (fileInputRef.current) fileInputRef.current.value = '';
                          if (editingItem) {
                            setMediaPreviewType(editingItem.mediaType || 'video');
                            setMediaPreview(
                              resolveMediaUrl(editingItem.mediaUrl || editingItem.videoUrl || editingItem.imageUrl || '')
                            );
                          } else {
                            setMediaPreview('');
                            setMediaPreviewType('');
                          }
                        }}
                      >
                        Remove File
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>

            {/* Optional Custom Thumbnail for Videos */}
            {isVideoSelected && (
              <div className="adm-field">
                <label>Custom Video Thumbnail (optional)</label>
                <div className="adm-thumb-row">
                  <button
                    type="button"
                    className="adm-btn adm-btn-ghost adm-btn-sm"
                    onClick={() => thumbInputRef.current?.click()}
                  >
                    <ImageIcon size={14} /> {thumbFile ? 'Change Thumbnail' : 'Upload Thumbnail'}
                  </button>
                  <input
                    ref={thumbInputRef}
                    type="file"
                    hidden
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => handleSelectThumbFile(e.target.files?.[0])}
                  />
                  {thumbPreview && (
                    <img src={thumbPreview} alt="Video thumbnail preview" className="adm-thumb-preview" />
                  )}
                  {thumbFile && (
                    <span className="adm-muted">
                      {thumbFile.name} ({formatFileSize(thumbFile.size)})
                    </span>
                  )}
                </div>
              </div>
            )}

            <div className="adm-form-grid">
              <div className="adm-field">
                <label htmlFor="p-title">Title *</label>
                <input
                  id="p-title"
                  className="adm-input"
                  placeholder="e.g. Royal Wedding Highlight Film"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  required
                />
              </div>

              <div className="adm-field">
                <label htmlFor="p-category">Category</label>
                <div className="adm-cat-inline">
                  <select
                    id="p-category"
                    className="adm-select"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                  >
                    <option value="">Select category...</option>
                    {categories.map((cat) => (
                      <option key={cat._id} value={cat.name}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="adm-btn adm-btn-ghost adm-btn-sm"
                    onClick={() => setShowNewCatInput((v) => !v)}
                  >
                    <Plus size={14} /> New Category
                  </button>
                </div>

                {showNewCatInput && (
                  <div className="adm-cat-new-row">
                    <input
                      className="adm-input"
                      placeholder="e.g. Wedding Shoot"
                      value={inlineCatName}
                      onChange={(e) => setInlineCatName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleCreateCategoryInline();
                        }
                      }}
                    />
                    <button
                      type="button"
                      className="adm-btn adm-btn-gold adm-btn-sm"
                      disabled={catBusy || !inlineCatName.trim()}
                      onClick={handleCreateCategoryInline}
                    >
                      Add
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="adm-field">
              <label htmlFor="p-desc">Description (optional)</label>
              <textarea
                id="p-desc"
                className="adm-textarea"
                placeholder="Brief details about this edit or shoot..."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>

            <label
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                marginBottom: '1.15rem',
                cursor: 'pointer',
              }}
            >
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => setForm({ ...form, featured: e.target.checked })}
              />
              <span>Show on Home page Featured Work</span>
            </label>

            {saving && (
              <div className="adm-progress-wrap">
                <div className="adm-progress-head">
                  <span>{mediaFile ? 'Uploading media...' : 'Saving changes...'}</span>
                  <span>{uploadProgress}%</span>
                </div>
                <div className="adm-progress-track">
                  <div className="adm-progress-fill" style={{ width: `${uploadProgress}%` }} />
                </div>
              </div>
            )}

            <div className="adm-row-actions">
              <button type="submit" className="adm-btn adm-btn-gold" disabled={saving}>
                {saving
                  ? `Uploading... ${uploadProgress}%`
                  : editingItem
                    ? 'Save Changes'
                    : 'Upload & Publish'}
              </button>
              <button
                type="button"
                className="adm-btn adm-btn-ghost"
                disabled={saving}
                onClick={() => {
                  setShowForm(false);
                  setEditingItem(null);
                  resetFileSelections();
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Portfolio Grid */}
      <div className="adm-card">
        <div className="adm-card-head">
          <h2 className="adm-card-title">All Projects ({filtered.length})</h2>
          <div className="adm-input-wrap" style={{ maxWidth: '280px', width: '100%' }}>
            <Search size={15} className="adm-input-icon" />
            <input
              className="adm-input"
              placeholder="Search title or category..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <div className="adm-empty">Loading portfolio...</div>
        ) : filtered.length === 0 ? (
          <div className="adm-empty">No portfolio items yet. Click &ldquo;Upload Project&rdquo; to add one.</div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 290px), 1fr))',
              gap: '1.25rem',
            }}
          >
            {filtered.map((item) => (
              <VideoCard
                key={item._id || item.id}
                title={item.title}
                category={item.category}
                description={item.description}
                mediaType={item.mediaType}
                storageType={item.storageType}
                mediaUrl={item.mediaUrl}
                videoUrl={item.videoUrl}
                imageUrl={item.imageUrl}
                thumbnailUrl={item.thumbnailUrl}
                platform={item.platform}
                featured={item.featured}
                compact
                onWatch={setActiveMedia}
                extraActions={
                  <div className="adm-row-actions">
                    <button
                      type="button"
                      className={`adm-btn adm-btn-sm ${item.featured ? 'adm-btn-gold' : 'adm-btn-ghost'}`}
                      onClick={() => handleToggleFeatured(item)}
                      title={item.featured ? 'Remove from Featured' : 'Mark as Featured'}
                    >
                      <Star size={13} />
                    </button>
                    <button
                      type="button"
                      className="adm-btn adm-btn-ghost adm-btn-sm"
                      onClick={() => openEdit(item)}
                      aria-label={`Edit ${item.title}`}
                    >
                      <Pencil size={13} />
                    </button>
                    <button
                      type="button"
                      className="adm-btn adm-btn-danger adm-btn-sm"
                      onClick={() => handleDelete(item)}
                      aria-label={`Delete ${item.title}`}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                }
              />
            ))}
          </div>
        )}
      </div>

      <VideoModal
        item={activeMedia}
        isOpen={Boolean(activeMedia)}
        onClose={() => setActiveMedia(null)}
      />
    </AdminLayout>
  );
}
