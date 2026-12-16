import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Eye, HelpCircle, Settings, ShieldCheck } from 'lucide-react';
import useAuth from '../hooks/useAuth';
import { fetchMyOrders } from '../services/orderService';
import LoadingSpinner from '../components/LoadingSpinner';
import { formatCurrency, formatDate } from '../utils/formatCurrency';
import { getApiErrorMessage } from '../utils/validators';
import { useToast } from '../context/ToastContext';

const ProfilePage = () => {
  const { user, updateProfile } = useAuth();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    street: user?.address?.street || '',
    city: user?.address?.city || '',
    state: user?.address?.state || '',
    postalCode: user?.address?.postalCode || '',
  });
  const [saving, setSaving] = useState(false);
  const [profileError, setProfileError] = useState('');

  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        phone: user.phone || '',
        street: user.address?.street || '',
        city: user.address?.city || '',
        state: user.address?.state || '',
        postalCode: user.address?.postalCode || '',
      });
    }
  }, [user]);

  useEffect(() => {
    const loadOrders = async () => {
      try {
        const data = await fetchMyOrders();
        setOrders(data.orders || []);
      } catch {
        // Graceful fallback
      } finally {
        setOrdersLoading(false);
      }
    };
    loadOrders();
  }, []);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileError('');
    if (form.name.trim().length < 2) {
      setProfileError('Name must be at least 2 characters.');
      return;
    }

    setSaving(true);
    try {
      await updateProfile({
        name: form.name.trim(),
        phone: form.phone.trim(),
        address: {
          street: form.street.trim(),
          city: form.city.trim(),
          state: form.state.trim(),
          postalCode: form.postalCode.trim(),
        },
      });
      showToast('Profile details updated.');
    } catch (err) {
      setProfileError(getApiErrorMessage(err, 'Failed to update profile.'));
    } finally {
      setSaving(false);
    }
  };

  const lifetimeSpend = orders
    .filter((o) => o.orderStatus !== 'cancelled')
    .reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);

  return (
    <div>
      {/* Section 1: Member Summary Header */}
      <section className="section-sm section-surface" style={{ borderBottom: '1px solid var(--border-light)' }}>
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: '20px', flexWrap: 'wrap', marginBottom: '26px' }}>
            <div>
              <span className="eyebrow">Member Account</span>
              <h1 className="heading-xl">Welcome, {user?.name?.split(' ')[0]}</h1>
            </div>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <Link to="/settings" className="btn btn-outline btn-sm">
                <Settings size={14} /> Account Settings
              </Link>
              <Link to="/shop" className="btn btn-primary btn-sm">
                Shop Collection <ArrowRight size={14} />
              </Link>
            </div>
          </div>

          <div className="grid-3">
            <div className="stat-card">
              <div className="text-muted" style={{ fontSize: '0.82rem' }}>Total Orders</div>
              <div className="stat-card-value">{orders.length}</div>
            </div>
            <div className="stat-card">
              <div className="text-muted" style={{ fontSize: '0.82rem' }}>Lifetime Spend</div>
              <div className="stat-card-value">{formatCurrency(lifetimeSpend)}</div>
            </div>
            <div className="stat-card">
              <div className="text-muted" style={{ fontSize: '0.82rem' }}>Member Since</div>
              <div className="stat-card-value" style={{ fontSize: '1.35rem' }}>
                {formatDate(user?.createdAt)}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Order History & Profile Editor */}
      <section className="section">
        <div className="container">
          <div className="two-col-layout">
            <div className="panel-card">
              <h2 className="heading-md" style={{ marginBottom: '18px' }}>Order History</h2>

              {ordersLoading ? (
                <LoadingSpinner label="Loading your orders..." />
              ) : orders.length === 0 ? (
                <div style={{ padding: '32px 0' }}>
                  <p className="text-muted" style={{ marginBottom: '16px' }}>
                    You haven’t placed any orders yet.
                  </p>
                  <Link to="/shop" className="btn btn-primary btn-sm">
                    Start Shopping
                  </Link>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Order</th>
                        <th>Date</th>
                        <th>Status</th>
                        <th>Total</th>
                        <th>Details</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.map((order) => (
                        <tr key={order._id}>
                          <td style={{ fontWeight: 600 }}>
                            #{order._id.slice(-8).toUpperCase()}
                          </td>
                          <td>{formatDate(order.createdAt)}</td>
                          <td>
                            <span className={`badge badge-${order.orderStatus}`}>
                              {order.orderStatus}
                            </span>
                          </td>
                          <td style={{ fontWeight: 600 }}>{formatCurrency(order.totalAmount)}</td>
                          <td>
                            <Link to={`/orders/${order._id}`} className="btn btn-sm btn-outline">
                              <Eye size={14} /> View
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="panel-card">
              <h2 className="heading-md" style={{ marginBottom: '6px' }}>Shipping &amp; Contact Details</h2>
              <p className="text-muted" style={{ fontSize: '0.86rem', marginBottom: '20px' }}>
                {user?.email} · Role: <strong style={{ textTransform: 'capitalize' }}>{user?.role}</strong>
              </p>

              {profileError && <div className="alert alert-error">{profileError}</div>}

              <form onSubmit={handleSaveProfile}>
                <div className="form-group">
                  <label htmlFor="prof-name" className="form-label">Full Name</label>
                  <input
                    id="prof-name"
                    className="form-input"
                    value={form.name}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="prof-phone" className="form-label">Phone</label>
                  <input
                    id="prof-phone"
                    className="form-input"
                    value={form.phone}
                    onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                    placeholder="+1 (555) 000-0000"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="prof-street" className="form-label">Saved Street Address</label>
                  <input
                    id="prof-street"
                    className="form-input"
                    value={form.street}
                    onChange={(e) => setForm((p) => ({ ...p, street: e.target.value }))}
                  />
                </div>

                <div className="grid-2" style={{ gap: '12px' }}>
                  <div className="form-group">
                    <label htmlFor="prof-city" className="form-label">City</label>
                    <input
                      id="prof-city"
                      className="form-input"
                      value={form.city}
                      onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="prof-state" className="form-label">State</label>
                    <input
                      id="prof-state"
                      className="form-input"
                      value={form.state}
                      onChange={(e) => setForm((p) => ({ ...p, state: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="prof-postal" className="form-label">Postal Code</label>
                  <input
                    id="prof-postal"
                    className="form-input"
                    value={form.postalCode}
                    onChange={(e) => setForm((p) => ({ ...p, postalCode: e.target.value }))}
                  />
                </div>

                <button type="submit" className="btn btn-primary btn-full" disabled={saving}>
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Account Quick Services */}
      <section className="section-sm section-surface" style={{ borderTop: '1px solid var(--border-light)' }}>
        <div className="container">
          <div className="grid-3">
            <Link to="/settings" className="panel-card" style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
              <ShieldCheck size={20} style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>
                <div style={{ fontWeight: 600 }}>Password &amp; Security</div>
                <p className="text-muted" style={{ fontSize: '0.84rem', marginTop: '4px' }}>
                  Update your password and manage email notification preferences.
                </p>
              </div>
            </Link>
            <Link to="/shop?category=Filters%20%26%20Accessories" className="panel-card" style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
              <Settings size={20} style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>
                <div style={{ fontWeight: 600 }}>Filter Replacements</div>
                <p className="text-muted" style={{ fontSize: '0.84rem', marginTop: '4px' }}>
                  Reorder Nano Zero cartridges and travel sleeves for your vessel.
                </p>
              </div>
            </Link>
            <Link to="/contact" className="panel-card" style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
              <HelpCircle size={20} style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>
                <div style={{ fontWeight: 600 }}>Warranty &amp; Concierge</div>
                <p className="text-muted" style={{ fontSize: '0.84rem', marginTop: '4px' }}>
                  Need help with an order or hardware claim? Contact our support desk.
                </p>
              </div>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ProfilePage;
