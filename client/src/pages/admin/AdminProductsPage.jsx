import { useCallback, useEffect, useState } from 'react';
import { Edit3, Plus, Trash2, X } from 'lucide-react';
import {
  createProduct,
  deleteProduct,
  fetchProducts,
  updateProduct,
} from '../../services/productService';
import LoadingSpinner from '../../components/LoadingSpinner';
import { formatCurrency } from '../../utils/formatCurrency';
import { getApiErrorMessage } from '../../utils/validators';
import { useToast } from '../../context/ToastContext';

const DEFAULT_CATEGORIES = [
  'Self-Cleaning Bottles',
  'Filtration Pitchers',
  'Insulated Drinkware',
  'Filters & Accessories',
];

const EMPTY_FORM = {
  name: '',
  shortDescription: '',
  description: '',
  price: '',
  stock: '',
  category: 'Self-Cleaning Bottles',
  customCategory: '',
  images: '/images/bottle-obsidian.jpg',
  colors: 'Obsidian Black, Alabaster White',
  capacity: '',
  material: '18/8 Stainless Steel',
  featured: false,
  bestSeller: false,
};

const AdminProductsPage = () => {
  const { showToast } = useToast();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchProducts({ limit: 50, sort: 'newest' });
      setProducts(data.products || []);
      const mergedCats = Array.from(
        new Set([...DEFAULT_CATEGORIES, ...(data.categories || [])])
      ).sort();
      setCategories(mergedCats);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load products.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingId(product._id);
    const isKnownCat = categories.includes(product.category);
    setForm({
      name: product.name || '',
      shortDescription: product.shortDescription || '',
      description: product.description || '',
      price: String(product.price ?? ''),
      stock: String(product.stock ?? ''),
      category: isKnownCat ? product.category : '__custom__',
      customCategory: isKnownCat ? '' : product.category || '',
      images: (product.images || []).join(', '),
      colors: (product.colors || []).join(', '),
      capacity: product.specifications?.Capacity || '',
      material: product.specifications?.Material || '',
      featured: Boolean(product.featured),
      bestSeller: Boolean(product.bestSeller),
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError('');

    const finalCategory =
      form.category === '__custom__' ? form.customCategory.trim() : form.category.trim();

    if (!form.name.trim() || !form.description.trim() || !finalCategory) {
      setFormError('Name, description, and category are required.');
      return;
    }

    const payload = {
      name: form.name.trim(),
      shortDescription: form.shortDescription.trim(),
      description: form.description.trim(),
      price: Number(form.price),
      stock: Number(form.stock),
      category: finalCategory,
      images: form.images.split(',').map((s) => s.trim()).filter(Boolean),
      colors: form.colors.split(',').map((s) => s.trim()).filter(Boolean),
      specifications: {
        ...(form.capacity.trim() && { Capacity: form.capacity.trim() }),
        ...(form.material.trim() && { Material: form.material.trim() }),
      },
      featured: form.featured,
      bestSeller: form.bestSeller,
    };

    if (payload.images.length === 0) {
      setFormError('Provide at least one product image URL.');
      return;
    }

    setSaving(true);
    try {
      if (editingId) {
        await updateProduct(editingId, payload);
        showToast('Product updated successfully.');
      } else {
        await createProduct(payload);
        showToast('Product created successfully.');
      }
      setModalOpen(false);
      await loadProducts();
    } catch (err) {
      setFormError(getApiErrorMessage(err, 'Failed to save product.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (product) => {
    if (!window.confirm(`Delete "${product.name}"? This action cannot be undone.`)) {
      return;
    }
    try {
      await deleteProduct(product._id);
      showToast('Product deleted.');
      setProducts((prev) => prev.filter((p) => p._id !== product._id));
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to delete product.'), 'error');
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px', flexWrap: 'wrap', marginBottom: '24px' }}>
        <div>
          <span className="eyebrow">Catalog</span>
          <h1 className="heading-lg">Product Management</h1>
        </div>
        <button type="button" onClick={openCreateModal} className="btn btn-primary">
          <Plus size={16} /> Add Product
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="panel-card">
        {loading ? (
          <LoadingSpinner label="Loading inventory..." />
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Flags</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product._id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <img
                          src={product.images?.[0] || '/images/bottle-obsidian.jpg'}
                          alt={product.name}
                          style={{ width: '48px', height: '48px', padding: '3px', borderRadius: '6px', objectFit: 'contain', background: 'var(--bg-surface)' }}
                        />
                        <div>
                          <div style={{ fontWeight: 600 }}>{product.name}</div>
                          <div className="text-muted" style={{ fontSize: '0.78rem' }}>
                            {(product.colors || []).join(', ')}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>{product.category}</td>
                    <td style={{ fontWeight: 600 }}>{formatCurrency(product.price)}</td>
                    <td>
                      <span
                        className={`badge ${
                          product.stock === 0
                            ? 'badge-cancelled'
                            : product.stock <= 10
                              ? 'badge-pending'
                              : 'badge-delivered'
                        }`}
                      >
                        {product.stock}
                      </span>
                    </td>
                    <td style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      {[product.featured && 'Featured', product.bestSeller && 'Best Seller']
                        .filter(Boolean)
                        .join(' · ') || 'Standard'}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                          type="button"
                          onClick={() => openEditModal(product)}
                          className="btn btn-sm btn-outline"
                          aria-label={`Edit ${product.name}`}
                        >
                          <Edit3 size={14} /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(product)}
                          className="btn btn-sm btn-danger"
                          aria-label={`Delete ${product.name}`}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-content">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 className="heading-md">{editingId ? 'Edit Product' : 'Add New Product'}</h2>
              <button type="button" onClick={() => setModalOpen(false)} className="btn-ghost" aria-label="Close modal">
                <X size={20} />
              </button>
            </div>

            {formError && <div className="alert alert-error">{formError}</div>}

            <form onSubmit={handleSave}>
              <div className="form-group">
                <label className="form-label">Product Name</label>
                <input
                  className="form-input"
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  required
                />
              </div>

              <div className="grid-2" style={{ gap: '14px' }}>
                <div className="form-group">
                  <label className="form-label">Price (USD)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    className="form-input"
                    value={form.price}
                    onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Stock Quantity</label>
                  <input
                    type="number"
                    min="0"
                    className="form-input"
                    value={form.stock}
                    onChange={(e) => setForm((p) => ({ ...p, stock: e.target.value }))}
                    required
                  />
                </div>
              </div>

              <div className="grid-2" style={{ gap: '14px' }}>
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select
                    className="form-select"
                    value={form.category}
                    onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                    <option value="__custom__">+ New Category</option>
                  </select>
                </div>

                {form.category === '__custom__' && (
                  <div className="form-group">
                    <label className="form-label">New Category Name</label>
                    <input
                      className="form-input"
                      value={form.customCategory}
                      onChange={(e) => setForm((p) => ({ ...p, customCategory: e.target.value }))}
                      placeholder="e.g. Hydration Bundles"
                    />
                  </div>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">Short Description</label>
                <input
                  className="form-input"
                  value={form.shortDescription}
                  onChange={(e) => setForm((p) => ({ ...p, shortDescription: e.target.value }))}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Full Description</label>
                <textarea
                  className="form-textarea"
                  value={form.description}
                  onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Image URLs (comma-separated)</label>
                <input
                  className="form-input"
                  value={form.images}
                  onChange={(e) => setForm((p) => ({ ...p, images: e.target.value }))}
                  placeholder="/images/bottle-obsidian.jpg, /images/bottle-alabaster.jpg"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Available Colors (comma-separated)</label>
                <input
                  className="form-input"
                  value={form.colors}
                  onChange={(e) => setForm((p) => ({ ...p, colors: e.target.value }))}
                />
              </div>

              <div className="grid-2" style={{ gap: '14px' }}>
                <div className="form-group">
                  <label className="form-label">Spec: Capacity</label>
                  <input
                    className="form-input"
                    value={form.capacity}
                    onChange={(e) => setForm((p) => ({ ...p, capacity: e.target.value }))}
                    placeholder="500 ml / 17 oz"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Spec: Material</label>
                  <input
                    className="form-input"
                    value={form.material}
                    onChange={(e) => setForm((p) => ({ ...p, material: e.target.value }))}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '20px', marginBottom: '22px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem' }}>
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm((p) => ({ ...p, featured: e.target.checked }))}
                  />
                  Featured Product
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem' }}>
                  <input
                    type="checkbox"
                    checked={form.bestSeller}
                    onChange={(e) => setForm((p) => ({ ...p, bestSeller: e.target.checked }))}
                  />
                  Best Seller
                </label>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button type="button" onClick={() => setModalOpen(false)} className="btn btn-outline">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : editingId ? 'Update Product' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminProductsPage;
