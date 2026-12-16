import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Minus, Plus, RefreshCw, ShieldCheck, ShoppingBag, Trash2, Truck } from 'lucide-react';
import useCart from '../hooks/useCart';
import useAuth from '../hooks/useAuth';
import useSettings from '../hooks/useSettings';
import { fetchProducts } from '../services/productService';
import ProductCard from '../components/ProductCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { formatCurrency } from '../utils/formatCurrency';

const CartPage = () => {
  const { cart, cartLoading, updateQuantity, removeFromCart } = useCart();
  const { isAuthenticated } = useAuth();
  const { settings } = useSettings();
  const navigate = useNavigate();
  const [recommendations, setRecommendations] = useState([]);

  useEffect(() => {
    const loadAddOns = async () => {
      try {
        const data = await fetchProducts({ limit: 4, sort: 'popularity' });
        setRecommendations(data.products || []);
      } catch {
        // Optional section
      }
    };
    loadAddOns();
  }, []);

  if (cartLoading) {
    return <LoadingSpinner label="Loading your shopping bag..." />;
  }

  const items = cart.items || [];
  const subtotal = Number(cart.totalPrice || 0);
  const freeThreshold = Number(settings.freeShippingThreshold ?? 100);
  const baseShipping = Number(settings.shippingFee ?? 10);
  const shipping = subtotal === 0 ? 0 : subtotal >= freeThreshold ? 0 : baseShipping;
  const estimatedTotal = Number((subtotal + shipping).toFixed(2));
  const hasOutOfStockItem = items.some((item) => (item.product?.stock ?? 0) < item.quantity);

  const cartIds = new Set(items.map((i) => i.product?._id || i.product));
  const filteredRecs = recommendations.filter((r) => !cartIds.has(r._id)).slice(0, 4);

  return (
    <div>
      {/* Section 1: Bag Items & Summary */}
      <section className="section">
        <div className="container">
          <span className="eyebrow">Your Bag</span>
          <h1 className="heading-xl" style={{ marginBottom: '32px' }}>Shopping Cart</h1>

          {items.length === 0 ? (
            <div className="panel-card" style={{ textAlign: 'center', padding: '72px 24px' }}>
              <ShoppingBag size={40} style={{ margin: '0 auto 16px', color: 'var(--text-muted)' }} />
              <h2 className="heading-md" style={{ marginBottom: '8px' }}>Your cart is empty</h2>
              <p className="text-muted" style={{ marginBottom: '26px' }}>
                Explore our self-cleaning bottles and filtration pitchers to get started.
              </p>
              <Link to="/shop" className="btn btn-primary">
                Browse Products <ArrowRight size={16} />
              </Link>
            </div>
          ) : (
            <div className="two-col-layout">
              <div>
                {hasOutOfStockItem && (
                  <div className="alert alert-error">
                    One or more items in your cart exceed current stock availability. Please adjust
                    quantities or remove unavailable items before checking out.
                  </div>
                )}

                {items.map((item) => {
                  const prod = item.product || {};
                  const productId = prod._id || item.product;
                  const stock = prod.stock ?? 0;
                  const isUnavailable = stock < 1;
                  const exceedsStock = item.quantity > stock;

                  return (
                    <div key={`${productId}-${item.color}`} className="cart-item-row">
                      <Link to={`/products/${productId}`} className="cart-item-thumb">
                        <img
                          src={prod.images?.[0] || '/images/bottle-obsidian.jpg'}
                          alt={prod.name || 'Product'}
                        />
                      </Link>

                      <div>
                        <Link to={`/products/${productId}`} style={{ fontWeight: 600, fontSize: '1rem' }}>
                          {prod.name || 'Product'}
                        </Link>
                        {item.color && (
                          <div className="text-muted" style={{ fontSize: '0.84rem', marginTop: '4px' }}>
                            Finish: {item.color}
                          </div>
                        )}
                        <div style={{ fontWeight: 500, fontSize: '0.92rem', marginTop: '6px' }}>
                          {formatCurrency(item.price)}
                        </div>
                        {isUnavailable ? (
                          <div className="form-error" style={{ marginTop: '6px' }}>
                            Out of stock — please remove
                          </div>
                        ) : exceedsStock ? (
                          <div className="form-error" style={{ marginTop: '6px' }}>
                            Only {stock} unit(s) remaining in stock
                          </div>
                        ) : null}
                      </div>

                      <div className="cart-item-actions" style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                        <div className="qty-selector">
                          <button
                            type="button"
                            className="qty-btn"
                            onClick={() => updateQuantity(productId, item.quantity - 1, item.color)}
                            aria-label="Decrease quantity"
                          >
                            <Minus size={14} />
                          </button>
                          <span className="qty-value">{item.quantity}</span>
                          <button
                            type="button"
                            className="qty-btn"
                            disabled={item.quantity >= stock}
                            onClick={() => updateQuantity(productId, item.quantity + 1, item.color)}
                            aria-label="Increase quantity"
                          >
                            <Plus size={14} />
                          </button>
                        </div>

                        <div style={{ minWidth: '78px', textAlign: 'right', fontWeight: 600 }}>
                          {formatCurrency(item.price * item.quantity)}
                        </div>

                        <button
                          type="button"
                          className="btn-ghost"
                          onClick={() => removeFromCart(productId, item.color)}
                          aria-label={`Remove ${prod.name || 'item'} from cart`}
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <aside className="summary-card">
                <h2 className="heading-md" style={{ marginBottom: '18px' }}>Order Summary</h2>
                <div className="summary-row">
                  <span className="text-secondary">Subtotal</span>
                  <span>{formatCurrency(subtotal)}</span>
                </div>
                <div className="summary-row">
                  <span className="text-secondary">Shipping</span>
                  <span>{shipping === 0 ? 'Free' : formatCurrency(shipping)}</span>
                </div>
                <div className="summary-row">
                  <span className="text-secondary">Tax</span>
                  <span className="text-muted">Calculated at checkout</span>
                </div>
                <div className="summary-row summary-total">
                  <span>Estimated Total</span>
                  <span>{formatCurrency(estimatedTotal)}</span>
                </div>

                {subtotal < freeThreshold && (
                  <p className="text-muted" style={{ fontSize: '0.82rem', marginTop: '10px' }}>
                    Add {formatCurrency(freeThreshold - subtotal)} more for complimentary express shipping.
                  </p>
                )}

                <button
                  type="button"
                  className="btn btn-primary btn-full"
                  style={{ marginTop: '22px' }}
                  disabled={hasOutOfStockItem}
                  onClick={() =>
                    navigate(isAuthenticated ? '/checkout' : '/login', {
                      state: { from: { pathname: '/checkout' } },
                    })
                  }
                >
                  {isAuthenticated ? 'Proceed to Checkout' : 'Sign In to Checkout'}
                  <ArrowRight size={16} />
                </button>
              </aside>
            </div>
          )}
        </div>
      </section>

      {/* Section 2: Frequently Paired Add-Ons */}
      {filteredRecs.length > 0 && (
        <section className="section section-surface" style={{ borderTop: '1px solid var(--border-light)' }}>
          <div className="container">
            <span className="eyebrow">Recommended</span>
            <h2 className="heading-lg" style={{ marginBottom: '28px' }}>Complete Your Hydration Kit</h2>
            <div className="grid-4">
              {filteredRecs.map((prod) => (
                <ProductCard key={prod._id} product={prod} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Section 3: Checkout Guarantees */}
      <section className="section-sm">
        <div className="container">
          <div className="grid-3">
            <div className="panel-card" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <Truck size={22} />
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.94rem' }}>Fast Dispatch</div>
                <div className="text-muted" style={{ fontSize: '0.84rem' }}>Ships within 24 business hours</div>
              </div>
            </div>
            <div className="panel-card" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <ShieldCheck size={22} />
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.94rem' }}>2-Year Hardware Warranty</div>
                <div className="text-muted" style={{ fontSize: '0.84rem' }}>Full PureVis™ cap &amp; seal coverage</div>
              </div>
            </div>
            <div className="panel-card" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <RefreshCw size={22} />
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.94rem' }}>30-Day Home Trial</div>
                <div className="text-muted" style={{ fontSize: '0.84rem' }}>Simple, hassle-free returns</div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default CartPage;
