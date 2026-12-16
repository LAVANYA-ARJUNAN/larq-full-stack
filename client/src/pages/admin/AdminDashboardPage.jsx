import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { DollarSign, Package, ShoppingCart, Users } from 'lucide-react';
import { fetchAdminOrders, fetchDashboardStats } from '../../services/adminService';
import LoadingSpinner from '../../components/LoadingSpinner';
import { formatCurrency, formatDate } from '../../utils/formatCurrency';
import { getApiErrorMessage } from '../../utils/validators';

const AdminDashboardPage = () => {
  const [data, setData] = useState(null);
  const [allOrders, setAllOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadStats = async () => {
      try {
        const [dashRes, ordRes] = await Promise.all([
          fetchDashboardStats(),
          fetchAdminOrders('all'),
        ]);
        setData(dashRes);
        setAllOrders(ordRes.orders || []);
      } catch (err) {
        setError(getApiErrorMessage(err, 'Unable to load dashboard metrics.'));
      } finally {
        setLoading(false);
      }
    };
    loadStats();
  }, []);

  if (loading) return <LoadingSpinner label="Loading admin overview..." />;
  if (error) return <div className="alert alert-error">{error}</div>;

  const stats = data?.stats || {};
  const recentOrders = data?.recentOrders || [];
  const lowStock = data?.lowStockProducts || [];

  const statusCounts = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'].map((status) => {
    const count = allOrders.filter((o) => o.orderStatus === status).length;
    const pct = allOrders.length ? Math.round((count / allOrders.length) * 100) : 0;
    return { status, count, pct };
  });

  return (
    <div>
      <div style={{ marginBottom: '28px' }}>
        <span className="eyebrow">Operations</span>
        <h1 className="heading-lg">Dashboard Overview</h1>
      </div>

      {/* Summary Cards */}
      <div className="grid-4" style={{ marginBottom: '24px' }}>
        <div className="stat-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: '0.84rem' }}>
            <span>Total Sales</span>
            <DollarSign size={17} />
          </div>
          <div className="stat-card-value">{formatCurrency(stats.totalSales)}</div>
        </div>

        <div className="stat-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: '0.84rem' }}>
            <span>Total Orders</span>
            <ShoppingCart size={17} />
          </div>
          <div className="stat-card-value">{stats.totalOrders ?? 0}</div>
        </div>

        <div className="stat-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: '0.84rem' }}>
            <span>Total Products</span>
            <Package size={17} />
          </div>
          <div className="stat-card-value">{stats.totalProducts ?? 0}</div>
        </div>

        <div className="stat-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: '0.84rem' }}>
            <span>Registered Users</span>
            <Users size={17} />
          </div>
          <div className="stat-card-value">{stats.totalUsers ?? 0}</div>
        </div>
      </div>

      {/* Fulfillment Pipeline Breakdown */}
      <div className="panel-card" style={{ marginBottom: '24px' }}>
        <h2 className="heading-md" style={{ marginBottom: '16px' }}>Order Fulfillment Pipeline</h2>
        <div style={{ display: 'grid', gap: '12px' }}>
          {statusCounts.map((item) => (
            <div key={item.status} style={{ display: 'grid', gridTemplateColumns: '110px 1fr 70px', gap: '14px', alignItems: 'center' }}>
              <span className={`badge badge-${item.status}`} style={{ justifySelf: 'start' }}>
                {item.status}
              </span>
              <div style={{ height: '8px', background: 'var(--bg-surface)', borderRadius: '99px', overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${item.pct}%`,
                    height: '100%',
                    background: 'var(--bg-dark)',
                    borderRadius: '99px',
                    transition: 'width 0.35s ease',
                  }}
                />
              </div>
              <span style={{ textAlign: 'right', fontSize: '0.84rem', fontWeight: 600 }}>
                {item.count} ({item.pct}%)
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Orders */}
      <div className="panel-card" style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h2 className="heading-md">Recent Orders</h2>
          <Link to="/admin/orders" className="btn btn-sm btn-outline">
            Manage Orders
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <p className="text-muted">No orders placed yet.</p>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order) => (
                  <tr key={order._id}>
                    <td style={{ fontWeight: 600 }}>#{order._id.slice(-8).toUpperCase()}</td>
                    <td>
                      <div>{order.user?.name || order.shippingAddress?.fullName}</div>
                      <div className="text-muted" style={{ fontSize: '0.78rem' }}>
                        {order.user?.email || order.shippingAddress?.email}
                      </div>
                    </td>
                    <td>{formatDate(order.createdAt)}</td>
                    <td>
                      <span className={`badge badge-${order.orderStatus}`}>{order.orderStatus}</span>
                    </td>
                    <td style={{ fontWeight: 600 }}>{formatCurrency(order.totalAmount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Low Stock Inventory */}
      <div className="panel-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h2 className="heading-md">Low Stock Alerts (10 or fewer)</h2>
          <Link to="/admin/products" className="btn btn-sm btn-outline">
            Manage Inventory
          </Link>
        </div>

        {lowStock.length === 0 ? (
          <p className="text-muted">All products are well stocked.</p>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Remaining Stock</th>
                </tr>
              </thead>
              <tbody>
                {lowStock.map((item) => (
                  <tr key={item._id}>
                    <td style={{ fontWeight: 500 }}>{item.name}</td>
                    <td>{item.category}</td>
                    <td>{formatCurrency(item.price)}</td>
                    <td>
                      <span className={`badge ${item.stock === 0 ? 'badge-cancelled' : 'badge-pending'}`}>
                        {item.stock} left
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboardPage;
