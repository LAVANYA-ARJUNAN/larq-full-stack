import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { CheckCircle2, Package } from 'lucide-react';
import { fetchOrderById } from '../services/orderService';
import LoadingSpinner from '../components/LoadingSpinner';
import { formatCurrency, formatDate } from '../utils/formatCurrency';

const OrderConfirmationPage = () => {
  const { id } = useParams();
  const location = useLocation();
  const [order, setOrder] = useState(location.state?.order || null);
  const [loading, setLoading] = useState(!location.state?.order);

  useEffect(() => {
    if (order) return;
    const loadOrder = async () => {
      try {
        const data = await fetchOrderById(id);
        setOrder(data.order);
      } catch {
        // Handled cleanly below
      } finally {
        setLoading(false);
      }
    };
    loadOrder();
  }, [id, order]);

  if (loading) return <LoadingSpinner label="Loading order confirmation..." />;

  if (!order) {
    return (
      <section className="section">
        <div className="container" style={{ textAlign: 'center', maxWidth: '520px' }}>
          <h1 className="heading-lg" style={{ marginBottom: '12px' }}>Order Placed</h1>
          <p className="text-muted" style={{ marginBottom: '24px' }}>
            You can view your order details inside your profile.
          </p>
          <Link to="/profile" className="btn btn-primary">View My Orders</Link>
        </div>
      </section>
    );
  }

  return (
    <section className="section">
      <div className="container" style={{ maxWidth: '760px' }}>
        <div className="panel-card" style={{ padding: '40px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
            <CheckCircle2 size={30} />
            <span className="eyebrow" style={{ marginBottom: 0 }}>Order Confirmed</span>
          </div>

          <h1 className="heading-lg" style={{ marginBottom: '8px' }}>
            Thank you, {order.shippingAddress?.fullName}
          </h1>
          <p className="text-secondary" style={{ marginBottom: '26px' }}>
            Order <strong>#{order._id.slice(-8).toUpperCase()}</strong> placed on{' '}
            {formatDate(order.createdAt)} is confirmed and queued for fulfillment.
          </p>

          <div
            style={{
              background: 'var(--bg-surface)',
              borderRadius: 'var(--radius-sm)',
              padding: '20px',
              marginBottom: '24px',
              display: 'grid',
              gap: '10px',
              fontSize: '0.9rem',
            }}
          >
            <div>
              <strong>Shipping To:</strong> {order.shippingAddress.address},{' '}
              {order.shippingAddress.city}, {order.shippingAddress.state}{' '}
              {order.shippingAddress.postalCode}
            </div>
            <div>
              <strong>Payment:</strong> {order.paymentMethod} ({order.paymentStatus})
            </div>
            <div>
              <strong>Status:</strong>{' '}
              <span className={`badge badge-${order.orderStatus}`}>{order.orderStatus}</span>
            </div>
          </div>

          <h2 className="heading-md" style={{ marginBottom: '14px' }}>Items Ordered</h2>
          <div style={{ borderTop: '1px solid var(--border-light)', marginBottom: '20px' }}>
            {order.items.map((item, index) => (
              <div
                key={`${item.product}-${index}`}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '12px 0',
                  borderBottom: '1px solid var(--border-light)',
                  fontSize: '0.92rem',
                }}
              >
                <span>
                  {item.name} × {item.quantity}
                  {item.color ? ` (${item.color})` : ''}
                </span>
                <strong>{formatCurrency(item.price * item.quantity)}</strong>
              </div>
            ))}
          </div>

          <div className="summary-row summary-total" style={{ marginBottom: '28px' }}>
            <span>Total Paid</span>
            <span>{formatCurrency(order.totalAmount)}</span>
          </div>

          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <Link to={`/orders/${order._id}`} className="btn btn-primary">
              <Package size={16} /> View Order Details
            </Link>
            <Link to="/shop" className="btn btn-outline">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default OrderConfirmationPage;
