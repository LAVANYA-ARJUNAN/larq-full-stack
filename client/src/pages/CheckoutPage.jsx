import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, ShieldCheck } from 'lucide-react';
import useAuth from '../hooks/useAuth';
import useCart from '../hooks/useCart';
import useSettings from '../hooks/useSettings';
import { createOrder } from '../services/orderService';
import { formatCurrency } from '../utils/formatCurrency';
import { getApiErrorMessage, validateEmail } from '../utils/validators';
import { useToast } from '../context/ToastContext';

const CheckoutPage = () => {
  const { user } = useAuth();
  const { cart, refreshCart } = useCart();
  const { settings } = useSettings();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [shipping, setShipping] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    postalCode: '',
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [placingOrder, setPlacingOrder] = useState(false);

  useEffect(() => {
    if (user) {
      setShipping((prev) => ({
        fullName: prev.fullName || user.name || '',
        email: prev.email || user.email || '',
        phone: prev.phone || user.phone || '',
        address: prev.address || user.address?.street || '',
        city: prev.city || user.address?.city || '',
        state: prev.state || user.address?.state || '',
        postalCode: prev.postalCode || user.address?.postalCode || '',
      }));
    }
  }, [user]);

  const items = cart.items || [];
  const itemsPrice = Number(cart.totalPrice || 0);
  const freeThreshold = Number(settings.freeShippingThreshold ?? 100);
  const baseShipping = Number(settings.shippingFee ?? 10);
  const taxPct = Number(settings.taxRatePercent ?? 8);
  const shippingPrice = itemsPrice >= freeThreshold ? 0 : baseShipping;
  const taxPrice = Number((itemsPrice * (taxPct / 100)).toFixed(2));
  const totalAmount = Number((itemsPrice + shippingPrice + taxPrice).toFixed(2));

  const validate = () => {
    const next = {};
    if (!shipping.fullName.trim()) next.fullName = 'Full name is required.';
    if (!validateEmail(shipping.email)) next.email = 'Valid email is required.';
    if (!shipping.phone.trim() || shipping.phone.trim().length < 7) {
      next.phone = 'Valid phone number is required.';
    }
    if (!shipping.address.trim()) next.address = 'Street address is required.';
    if (!shipping.city.trim()) next.city = 'City is required.';
    if (!shipping.state.trim()) next.state = 'State / Province is required.';
    if (!shipping.postalCode.trim()) next.postalCode = 'Postal code is required.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setShipping((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setServerError('');

    if (items.length === 0) {
      setServerError('Your cart is empty.');
      return;
    }

    if (!validate()) return;

    setPlacingOrder(true);
    try {
      const payload = {
        shippingAddress: shipping,
        paymentMethod: 'Simulated Payment (Demo)',
        items: items.map((item) => ({
          product: item.product?._id || item.product,
          quantity: item.quantity,
          color: item.color,
        })),
      };

      const data = await createOrder(payload);
      await refreshCart();
      showToast('Order placed successfully!');
      navigate(`/order-confirmation/${data.order._id}`, {
        state: { order: data.order },
        replace: true,
      });
    } catch (err) {
      const msg = getApiErrorMessage(err, 'Could not place order.');
      setServerError(msg);
      showToast(msg, 'error');
    } finally {
      setPlacingOrder(false);
    }
  };

  if (items.length === 0) {
    return (
      <section className="section">
        <div className="container" style={{ textAlign: 'center', maxWidth: '520px' }}>
          <h1 className="heading-lg" style={{ marginBottom: '10px' }}>Your cart is empty</h1>
          <p className="text-muted" style={{ marginBottom: '24px' }}>
            Add products to your cart before proceeding to checkout.
          </p>
          <Link to="/shop" className="btn btn-primary">Return to Shop</Link>
        </div>
      </section>
    );
  }

  return (
    <section className="section">
      <div className="container">
        <span className="eyebrow">Secure Checkout</span>
        <h1 className="heading-xl" style={{ marginBottom: '32px' }}>Shipping &amp; Order Review</h1>

        {serverError && <div className="alert alert-error">{serverError}</div>}

        <form onSubmit={handlePlaceOrder} className="two-col-layout" noValidate>
          <div className="panel-card" style={{ padding: '32px' }}>
            <h2 className="heading-md" style={{ marginBottom: '22px' }}>Shipping Details</h2>

            <div className="grid-2" style={{ gap: '16px' }}>
              <div className="form-group">
                <label htmlFor="chk-name" className="form-label">Customer Name</label>
                <input
                  id="chk-name"
                  name="fullName"
                  className="form-input"
                  value={shipping.fullName}
                  onChange={handleChange}
                />
                {errors.fullName && <span className="form-error">{errors.fullName}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="chk-email" className="form-label">Email Address</label>
                <input
                  id="chk-email"
                  name="email"
                  type="email"
                  className="form-input"
                  value={shipping.email}
                  onChange={handleChange}
                />
                {errors.email && <span className="form-error">{errors.email}</span>}
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="chk-phone" className="form-label">Phone Number</label>
              <input
                id="chk-phone"
                name="phone"
                type="tel"
                className="form-input"
                value={shipping.phone}
                onChange={handleChange}
                placeholder="+1 (555) 234-5678"
              />
              {errors.phone && <span className="form-error">{errors.phone}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="chk-address" className="form-label">Street Address</label>
              <input
                id="chk-address"
                name="address"
                className="form-input"
                value={shipping.address}
                onChange={handleChange}
                placeholder="450 Townsend St, Apt 4B"
              />
              {errors.address && <span className="form-error">{errors.address}</span>}
            </div>

            <div className="grid-3" style={{ gap: '16px' }}>
              <div className="form-group">
                <label htmlFor="chk-city" className="form-label">City</label>
                <input
                  id="chk-city"
                  name="city"
                  className="form-input"
                  value={shipping.city}
                  onChange={handleChange}
                />
                {errors.city && <span className="form-error">{errors.city}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="chk-state" className="form-label">State</label>
                <input
                  id="chk-state"
                  name="state"
                  className="form-input"
                  value={shipping.state}
                  onChange={handleChange}
                />
                {errors.state && <span className="form-error">{errors.state}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="chk-postal" className="form-label">Postal Code</label>
                <input
                  id="chk-postal"
                  name="postalCode"
                  className="form-input"
                  value={shipping.postalCode}
                  onChange={handleChange}
                />
                {errors.postalCode && <span className="form-error">{errors.postalCode}</span>}
              </div>
            </div>

            <div
              style={{
                marginTop: '14px',
                padding: '18px',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--bg-surface)',
                border: '1px solid var(--border-light)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600, marginBottom: '6px' }}>
                <Lock size={15} /> Simulated Payment Authorization
              </div>
              <p className="text-secondary" style={{ fontSize: '0.86rem' }}>
                This environment uses a simulated payment confirmation flow. No real card details
                are collected or charged. Final prices and stock are verified on the server.
              </p>
            </div>
          </div>

          <aside className="summary-card">
            <h2 className="heading-md" style={{ marginBottom: '18px' }}>Order Summary</h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '18px' }}>
              {items.map((item) => {
                const prod = item.product || {};
                return (
                  <div
                    key={`${prod._id || item.product}-${item.color}`}
                    style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', fontSize: '0.9rem' }}
                  >
                    <div>
                      <div style={{ fontWeight: 500 }}>{prod.name || 'Item'}</div>
                      <div className="text-muted" style={{ fontSize: '0.8rem' }}>
                        Qty {item.quantity}{item.color ? ` · ${item.color}` : ''}
                      </div>
                    </div>
                    <div style={{ fontWeight: 600 }}>
                      {formatCurrency(item.price * item.quantity)}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="summary-row" style={{ borderTop: '1px solid var(--border-light)', paddingTop: '14px' }}>
              <span className="text-secondary">Subtotal</span>
              <span>{formatCurrency(itemsPrice)}</span>
            </div>
            <div className="summary-row">
              <span className="text-secondary">Shipping</span>
              <span>{shippingPrice === 0 ? 'Free' : formatCurrency(shippingPrice)}</span>
            </div>
            <div className="summary-row">
              <span className="text-secondary">Estimated Tax ({taxPct}%)</span>
              <span>{formatCurrency(taxPrice)}</span>
            </div>
            <div className="summary-row summary-total">
              <span>Total</span>
              <span>{formatCurrency(totalAmount)}</span>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-full"
              style={{ marginTop: '22px' }}
              disabled={placingOrder}
            >
              <ShieldCheck size={17} />
              {placingOrder ? 'Processing Order...' : `Place Order · ${formatCurrency(totalAmount)}`}
            </button>
          </aside>
        </form>
      </div>
    </section>
  );
};

export default CheckoutPage;
