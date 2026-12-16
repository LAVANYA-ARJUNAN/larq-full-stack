import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, ShoppingBag } from 'lucide-react';
import { formatCurrency, getColorHex } from '../utils/formatCurrency';
import useCart from '../hooks/useCart';
import QuickViewModal from './QuickViewModal';

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const [activeColorIdx, setActiveColorIdx] = useState(0);
  const [quickViewOpen, setQuickViewOpen] = useState(false);

  const outOfStock = product.stock < 1;
  const activeColor = product.colors?.[activeColorIdx] || product.colors?.[0] || '';
  const activeImage =
    product.images?.[activeColorIdx] ||
    product.images?.[0] ||
    '/images/bottle-obsidian.jpg';

  const handleQuickAdd = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    await addToCart(product, 1, activeColor);
  };

  const handleOpenQuickView = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setQuickViewOpen(true);
  };

  return (
    <>
      <article className="product-card">
        <Link to={`/products/${product._id}`} className="product-card-media">
          <img key={activeImage} src={activeImage} alt={product.name} loading="lazy" className="stage-swap" />

          {outOfStock ? (
            <span className="product-card-badge" style={{ background: '#7f1d1d', color: '#ffffff' }}>
              Sold Out
            </span>
          ) : product.bestSeller ? (
            <span className="product-card-badge">Best Seller</span>
          ) : product.featured ? (
            <span className="product-card-badge">Featured</span>
          ) : null}

          <div className="product-card-overlay-actions">
            <button
              type="button"
              className="btn btn-white btn-sm"
              onClick={handleOpenQuickView}
              aria-label={`Quick view ${product.name}`}
              style={{ border: '1px solid var(--border-light)' }}
            >
              <Eye size={14} /> Quick View
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              style={{ flex: 1 }}
              disabled={outOfStock}
              onClick={handleQuickAdd}
              aria-label={`Add ${product.name} to bag`}
            >
              <ShoppingBag size={14} />
              {outOfStock ? 'Sold Out' : 'Add'}
            </button>
          </div>
        </Link>

        <div className="product-card-body">
          <div className="product-card-top">
            <Link to={`/products/${product._id}`} className="product-card-title">
              {product.name}
            </Link>
            <span className="product-price">{formatCurrency(product.price)}</span>
          </div>

          <span className="product-card-category">{product.category}</span>

          {product.colors?.length > 0 && (
            <div className="product-card-swatches" aria-label="Select finish">
              {product.colors.slice(0, 4).map((color, idx) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setActiveColorIdx(idx)}
                  className={`card-swatch-btn ${activeColorIdx === idx ? 'active' : ''}`}
                  title={color}
                  aria-label={`Preview ${color}`}
                  style={{ backgroundColor: getColorHex(color) }}
                />
              ))}
              <span className="text-muted" style={{ fontSize: '0.75rem', marginLeft: '2px' }}>
                {activeColor}
              </span>
            </div>
          )}
        </div>
      </article>

      {quickViewOpen && (
        <QuickViewModal product={product} onClose={() => setQuickViewOpen(false)} />
      )}
    </>
  );
};

export default ProductCard;
