import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Minus, Plus, ShoppingBag, X } from 'lucide-react';
import useCart from '../hooks/useCart';
import { formatCurrency, getColorHex } from '../utils/formatCurrency';

const QuickViewModal = ({ product, onClose }) => {
  const { addToCart } = useCart();
  const [selectedColor, setSelectedColor] = useState(product?.colors?.[0] || '');
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);

  if (!product) return null;

  const outOfStock = product.stock < 1;
  const specEntries = Object.entries(product.specifications || {}).slice(0, 4);

  const handleAdd = async () => {
    setAdding(true);
    const ok = await addToCart(product, quantity, selectedColor);
    setAdding(false);
    if (ok) onClose();
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={`Quick view ${product.name}`} onClick={onClose}>
      <div className="modal-content quickview-modal" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
          <span className="eyebrow" style={{ marginBottom: 0 }}>{product.category}</span>
          <button type="button" onClick={onClose} className="icon-btn" style={{ width: '34px', height: '34px' }} aria-label="Close quick view">
            <X size={16} />
          </button>
        </div>

        <div className="quickview-grid">
          <div>
            <div className="quickview-media">
              <img
                src={product.images?.[selectedImageIdx] || product.images?.[0] || '/images/bottle-obsidian.jpg'}
                alt={product.name}
              />
            </div>
            {product.images?.length > 1 && (
              <div className="pdp-thumbs">
                {product.images.map((img, idx) => (
                  <button
                    key={`${img}-${idx}`}
                    type="button"
                    className={`pdp-thumb ${selectedImageIdx === idx ? 'active' : ''}`}
                    style={{ width: '60px', height: '60px' }}
                    onClick={() => setSelectedImageIdx(idx)}
                  >
                    <img src={img} alt="" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            <h2 className="heading-md" style={{ marginBottom: '8px' }}>{product.name}</h2>
            <div style={{ fontSize: '1.35rem', fontWeight: 700, marginBottom: '14px' }}>
              {formatCurrency(product.price)}
            </div>
            <p className="text-secondary" style={{ fontSize: '0.9rem', lineHeight: 1.65, marginBottom: '18px' }}>
              {product.shortDescription || product.description}
            </p>

            {product.colors?.length > 0 && (
              <div style={{ marginBottom: '18px' }}>
                <div style={{ fontSize: '0.8rem', fontWeight: 600, marginBottom: '8px' }}>
                  Finish: <span className="text-secondary">{selectedColor}</span>
                </div>
                <div className="swatch-row">
                  {product.colors.map((color, idx) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => {
                        setSelectedColor(color);
                        if (product.images?.[idx]) setSelectedImageIdx(idx);
                      }}
                      className={`swatch-btn ${selectedColor === color ? 'active' : ''}`}
                      style={{ padding: '6px 12px', fontSize: '0.78rem' }}
                    >
                      <span className="swatch-dot" style={{ backgroundColor: getColorHex(color) }} />
                      {color}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {specEntries.length > 0 && (
              <div style={{ marginBottom: '20px', borderTop: '1px solid var(--border-light)', paddingTop: '12px' }}>
                {specEntries.map(([k, v]) => (
                  <div key={k} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', padding: '4px 0' }}>
                    <span className="text-muted">{k}</span>
                    <span style={{ fontWeight: 500 }}>{String(v)}</span>
                  </div>
                ))}
              </div>
            )}

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
              <div className="qty-selector">
                <button
                  type="button"
                  className="qty-btn"
                  disabled={outOfStock || quantity <= 1}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                >
                  <Minus size={14} />
                </button>
                <span className="qty-value">{quantity}</span>
                <button
                  type="button"
                  className="qty-btn"
                  disabled={outOfStock || quantity >= product.stock}
                  onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                >
                  <Plus size={14} />
                </button>
              </div>

              <button
                type="button"
                className="btn btn-primary"
                style={{ flex: 1 }}
                disabled={outOfStock || adding}
                onClick={handleAdd}
              >
                <ShoppingBag size={16} />
                {outOfStock ? 'Out of Stock' : adding ? 'Adding...' : 'Add to Bag'}
              </button>
            </div>

            <Link
              to={`/products/${product._id}`}
              onClick={onClose}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.84rem', fontWeight: 600 }}
            >
              View Full Product Details <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuickViewModal;
