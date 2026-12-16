import { useCallback, useEffect, useState } from 'react';
import { Eye, X } from 'lucide-react';
import { fetchAdminOrders, updateOrderStatus } from '../../services/adminService';
import LoadingSpinner from '../../components/LoadingSpinner';
import { formatCurrency, formatDate } from '../../utils/formatCurrency';
import { getApiErrorMessage } from '../../utils/validators';
import { useToast } from '../../context/ToastContext';

const STATUS_OPTIONS = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

const AdminOrdersPage = () => {
  const { showToast } = useToast();
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchAdminOrders(statusFilter);
      setOrders(data.orders || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to fetch orders.'));
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleStatusChange = async (orderId, nextStatus) => {
    try {
      const data = await updateOrderStatus(orderId, nextStatus);
      setOrders((prev) =>
        prev.map((o) => (o._id === orderId ? data.order : o))
      );
      if (selectedOrder?._id === orderId) {
        setSelectedOrder(data.order);
      }
      showToast(`Order status updated to ${nextStatus}.`);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to update status.'), 'error');
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px', flexWrap: 'wrap', marginBottom: '24px' }}>
        <div>
          <span className="eyebrow">Fulfillment</span>
          <h1 className="heading-lg">Order Management</h1>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="form-select"
          style={{ width: 'auto', minWidth: '180px' }}
          aria-label="Filter orders by status"
        >
          <option value="all">All Statuses</option>
          {STATUS_OPTIONS.map((status) => (
            <option key={status} value={status} style={{ textTransform: 'capitalize' }}>
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </option>
          ))}
        </select>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="panel-card">
        {loading ? (
          <LoadingSpinner label="Loading customer orders..." />
        ) : orders.length === 0 ? (
          <p className="text-muted">No orders match the selected filter.</p>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order._id}>
                    <td style={{ fontWeight: 600 }}>#{order._id.slice(-8).toUpperCase()}</td>
                    <td>
                      <div>{order.user?.name || order.shippingAddress?.fullName}</div>
                      <div className="text-muted" style={{ fontSize: '0.78rem' }}>
                        {order.user?.email || order.shippingAddress?.email}
                      </div>
                    </td>
                    <td>{formatDate(order.createdAt)}</td>
                    <td>{order.items.reduce((sum, i) => sum + i.quantity, 0)}</td>
                    <td style={{ fontWeight: 600 }}>{formatCurrency(order.totalAmount)}</td>
                    <td>
                      <select
                        value={order.orderStatus}
                        onChange={(e) => handleStatusChange(order._id, e.target.value)}
                        className="form-select"
                        style={{ padding: '6px 10px', fontSize: '0.84rem', width: 'auto' }}
                        aria-label={`Order status for ${order._id}`}
                      >
                        {STATUS_OPTIONS.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <button
                        type="button"
                        onClick={() => setSelectedOrder(order)}
                        className="btn btn-sm btn-outline"
                      >
                        <Eye size={14} /> Inspect
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedOrder && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-content">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
              <h2 className="heading-md">Order #{selectedOrder._id.slice(-8).toUpperCase()}</h2>
              <button type="button" onClick={() => setSelectedOrder(null)} className="btn-ghost" aria-label="Close modal">
                <X size={20} />
              </button>
            </div>

            <div style={{ background: 'var(--bg-surface)', padding: '16px', borderRadius: 'var(--radius-sm)', marginBottom: '18px', fontSize: '0.9rem' }}>
              <div style={{ fontWeight: 600, marginBottom: '6px' }}>Shipping Address</div>
              <div>{selectedOrder.shippingAddress.fullName}</div>
              <div>{selectedOrder.shippingAddress.address}</div>
              <div>
                {selectedOrder.shippingAddress.city}, {selectedOrder.shippingAddress.state}{' '}
                {selectedOrder.shippingAddress.postalCode}
              </div>
              <div>{selectedOrder.shippingAddress.phone} · {selectedOrder.shippingAddress.email}</div>
            </div>

            <div style={{ marginBottom: '18px' }}>
              {selectedOrder.items.map((item, idx) => (
                <div
                  key={`${item.product}-${idx}`}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '10px 0',
                    borderBottom: '1px solid var(--border-light)',
                    fontSize: '0.9rem',
                  }}
                >
                  <span>
                    {item.name} × {item.quantity} {item.color ? `(${item.color})` : ''}
                  </span>
                  <strong>{formatCurrency(item.price * item.quantity)}</strong>
                </div>
              ))}
            </div>

            <div className="summary-row summary-total">
              <span>Order Total</span>
              <span>{formatCurrency(selectedOrder.totalAmount)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminOrdersPage;
