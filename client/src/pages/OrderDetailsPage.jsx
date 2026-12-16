import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { fetchOrderById } from '../services/orderService';
import LoadingSpinner from '../components/LoadingSpinner';
import { formatCurrency, formatDate } from '../utils/formatCurrency';
import { getApiErrorMessage } from '../utils/validators';

const OrderDetailsPage = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadOrder = async () => {
      try {
        const data = await fetchOrderById(id);
        setOrder(data.order);
      } catch (err) {
        setError(getApiErrorMessage(err, 'Unable to load order details.'));
      } finally {
        setLoading(false);
      }
    };
    loadOrder();
  }, [id]);

  if (loading) return <LoadingSpinner label="Loading order details..." />;

  if (error || !order) {
    return (
      <section className="section">
        <div className="container" style={{ maxWidth: '560px', textAlign: 'center' }}>
          <div className="alert alert-error">{error || 'Order not found.'}</div>
          <Link to="/profile" className="btn btn-primary">Back to Profile</Link>
        </div>
      </section>
    );
  }

  return (
    <section className="section">
      <div className="container" style={{ maxWidth: '880px' }}>
        <Link
          to="/profile"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '0.88rem',
            color: 'var(--text-secondary)',
            marginBottom: '22px',
          }}
        >
          <ArrowLeft size={15} /> Back to Order History
        </Link>

        <div className="panel-card" style={{ padding: '32px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px', marginBottom: '28px' }}>
            <div>
              <span className="eyebrow">Order Summary</span>
              <h1 className="heading-lg">Order #{order._id.slice(-8).toUpperCase()}</h1>
              <p className="text-muted" style={{ fontSize: '0.88rem', marginTop: '4px' }}>
                Placed on {formatDate(order.createdAt)}
              </p>
            </div>
            <span className={`badge badge-${order.orderStatus}`}>{order.orderStatus}</span>
          </div>

          <div className="grid-2" style={{ gap: '20px', marginBottom: '28px' }}>
            <div style={{ padding: '18px', background: 'var(--bg-surface)', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ fontWeight: 600, marginBottom: '8px' }}>Shipping Address</div>
              <div className="text-secondary" style={{ fontSize: '0.9rem', lineHeight: 1.7 }}>
                <div>{order.shippingAddress.fullName}</div>
                <div>{order.shippingAddress.address}</div>
                <div>
                  {order.shippingAddress.city}, {order.shippingAddress.state}{' '}
                  {order.shippingAddress.postalCode}
                </div>
                <div>{order.shippingAddress.phone}</div>
                <div>{order.shippingAddress.email}</div>
              </div>
            </div>

            <div style={{ padding: '18px', background: 'var(--bg-surface)', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ fontWeight: 600, marginBottom: '8px' }}>Payment &amp; Totals</div>
              <div className="summary-row" style={{ padding: '4px 0' }}>
                <span className="text-secondary">Method</span>
                <span>{order.paymentMethod}</span>
              </div>
              <div className="summary-row" style={{ padding: '4px 0' }}>
                <span className="text-secondary">Items Subtotal</span>
                <span>{formatCurrency(order.itemsPrice)}</span>
              </div>
              <div className="summary-row" style={{ padding: '4px 0' }}>
                <span className="text-secondary">Shipping</span>
                <span>{order.shippingPrice === 0 ? 'Free' : formatCurrency(order.shippingPrice)}</span>
              </div>
              <div className="summary-row" style={{ padding: '4px 0' }}>
                <span className="text-secondary">Tax</span>
                <span>{formatCurrency(order.taxPrice)}</span>
              </div>
              <div className="summary-row summary-total" style={{ paddingTop: '10px', marginTop: '6px' }}>
                <span>Total</span>
                <span>{formatCurrency(order.totalAmount)}</span>
              </div>
            </div>
          </div>

          <h2 className="heading-md" style={{ marginBottom: '12px' }}>Items</h2>
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Finish</th>
                  <th>Price</th>
                  <th>Qty</th>
                  <th>Line Total</th>
                </tr>
              </thead>
              <tbody>
                {order.items.map((item, idx) => (
                  <tr key={`${item.product}-${idx}`}>
                    <td style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <img
                        src={item.image || '/images/bottle-obsidian.jpg'}
                        alt={item.name}
                        style={{ width: '48px', height: '48px', padding: '3px', borderRadius: '6px', objectFit: 'contain', background: 'var(--bg-surface)' }}
                      />
                      <span style={{ fontWeight: 500 }}>{item.name}</span>
                    </td>
                    <td>{item.color || '—'}</td>
                    <td>{formatCurrency(item.price)}</td>
                    <td>{item.quantity}</td>
                    <td style={{ fontWeight: 600 }}>{formatCurrency(item.price * item.quantity)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
};

export default OrderDetailsPage;
