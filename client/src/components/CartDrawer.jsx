import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import useCart from '../hooks/useCart';
import useAuth from '../hooks/useAuth';
import useSettings from '../hooks/useSettings';
import { formatCurrency } from '../utils/formatCurrency';

const CartDrawer = () => {
  const { cart, itemCount, drawerOpen, closeDrawer, updateQuantity, removeFromCart } = useCart();
  const { isAuthenticated } = useAuth();
  const { settings } = useSettings();
  const navigate = useNavigate();

  if (!drawerOpen) return null;

  const items = cart.items || [];
  const subtotal = Number(cart.totalPrice || 0);
  const freeShippingThreshold = Number(settings.freeShippingThreshold ?? 100);
  const remaining = Math.max(0, freeShippingThreshold - subtotal);
  const progress = Math.min(100, (subtotal / freeShippingThreshold) * 100);

  const handleCheckout = () => {
    closeDrawer();
    navigate(isAuthenticated ? '/checkout' : '/login', {
      state: { from: { pathname: '/checkout' } },
    });
  };

  return (
    <div
      className="drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag drawer"
      onClick={closeDrawer}
    >
      <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <ShoppingBag size={18} />
            <strong style={{ fontSize: '0.98rem' }}>Your Bag ({itemCount})</strong>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            className="icon-btn"
            style={{ width: '34px', height: '34px' }}
            aria-label="Close bag drawer"
          >
            <X size={16} />
          </button>
        </div>

        {/* Free Shipping Progress */}
        {items.length > 0 && (
          <div style={{ padding: '14px 24px', background: 'var(--bg-surface)', borderBottom: '1px solid var(--border-light)' }}>
            <div style={{ fontSize: '0.8rem', marginBottom: '8px', color: 'var(--text-secondary)' }}>
              {remaining === 0
                ? 'You unlocked complimentary express shipping.'
                : `Add ${formatCurrency(remaining)} more for complimentary express shipping.`}
            </div>
            <div style={{ height: '4px', background: 'var(--border-light)', borderRadius: '99px', overflow: 'hidden' }}>
              <div
                style={{
                  width: `${progress}%`,
                  height: '100%',
                  background: 'var(--bg-dark)',
                  transition: 'width 0.3s ease',
                }}
              />
            </div>
          </div>
        )}

        <div className="drawer-body">
          {items.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '72px 16px' }}>
              <ShoppingBag size={36} style={{ margin: '0 auto 14px', color: 'var(--text-muted)' }} />
              <p style={{ fontWeight: 600, marginBottom: '6px' }}>Your bag is empty</p>
              <p className="text-muted" style={{ fontSize: '0.88rem', marginBottom: '22px' }}>
                Explore self-cleaning bottles and Nano Zero filtration.
              </p>
              <Link to="/shop" onClick={closeDrawer} className="btn btn-primary btn-sm">
                Explore Shop
              </Link>
            </div>
          ) : (
            items.map((item) => {
              const prod = item.product || {};
              const productId = prod._id || item.product;
              const stock = prod.stock ?? 0;

              return (
                <div
                  key={`${productId}-${item.color}`}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '76px 1fr',
                    gap: '14px',
                    padding: '16px 0',
                    borderBottom: '1px solid var(--border-light)',
                  }}
                >
                  <Link
                    to={`/products/${productId}`}
                    onClick={closeDrawer}
                    style={{
                      width: '76px',
                      height: '86px',
                      borderRadius: 'var(--radius-sm)',
                      overflow: 'hidden',
                      padding: '6px',
                      background: 'var(--bg-surface)',
                      border: '1px solid var(--border-light)',
                    }}
                  >
                    <img
                      src={prod.images?.[0] || '/images/bottle-obsidian.jpg'}
                      alt={prod.name || 'Product'}
                      style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                    />
                  </Link>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                      <Link
                        to={`/products/${productId}`}
                        onClick={closeDrawer}
                        style={{ fontWeight: 600, fontSize: '0.9rem', lineHeight: 1.3 }}
                      >
                        {prod.name || 'Product'}
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeFromCart(productId, item.color)}
                        style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)' }}
                        aria-label={`Remove ${prod.name || 'item'}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>

                    {item.color && (
                      <span className="text-muted" style={{ fontSize: '0.78rem' }}>
                        {item.color}
                      </span>
                    )}

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto', paddingTop: '6px' }}>
                      <div className="qty-selector" style={{ transform: 'scale(0.9)', transformOrigin: 'left' }}>
                        <button
                          type="button"
                          className="qty-btn"
                          onClick={() => updateQuantity(productId, item.quantity - 1, item.color)}
                          aria-label="Decrease quantity"
                        >
                          <Minus size={13} />
                        </button>
                        <span className="qty-value">{item.quantity}</span>
                        <button
                          type="button"
                          className="qty-btn"
                          disabled={item.quantity >= stock}
                          onClick={() => updateQuantity(productId, item.quantity + 1, item.color)}
                          aria-label="Increase quantity"
                        >
                          <Plus size={13} />
                        </button>
                      </div>

                      <strong style={{ fontSize: '0.92rem' }}>
                        {formatCurrency(item.price * item.quantity)}
                      </strong>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {items.length > 0 && (
          <div className="drawer-footer">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '14px', fontSize: '0.95rem' }}>
              <span className="text-secondary">Subtotal</span>
              <strong style={{ fontSize: '1.08rem' }}>{formatCurrency(subtotal)}</strong>
            </div>
            <div style={{ display: 'grid', gap: '10px' }}>
              <button type="button" onClick={handleCheckout} className="btn btn-primary btn-full">
                {isAuthenticated ? 'Checkout Now' : 'Sign In & Checkout'} <ArrowRight size={15} />
              </button>
              <Link to="/cart" onClick={closeDrawer} className="btn btn-outline btn-full btn-sm">
                View Full Bag
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CartDrawer;
