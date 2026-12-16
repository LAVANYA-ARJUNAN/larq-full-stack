import { useEffect, useState } from 'react';
import { Eye, X } from 'lucide-react';
import { fetchAdminUserDetails, fetchAdminUsers } from '../../services/adminService';
import LoadingSpinner from '../../components/LoadingSpinner';
import { formatCurrency, formatDate } from '../../utils/formatCurrency';
import { getApiErrorMessage } from '../../utils/validators';

const AdminUsersPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedDetails, setSelectedDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  useEffect(() => {
    const loadUsers = async () => {
      try {
        const data = await fetchAdminUsers();
        setUsers(data.users || []);
      } catch (err) {
        setError(getApiErrorMessage(err, 'Unable to load users.'));
      } finally {
        setLoading(false);
      }
    };
    loadUsers();
  }, []);

  const handleInspectUser = async (userId) => {
    setDetailsLoading(true);
    try {
      const data = await fetchAdminUserDetails(userId);
      setSelectedDetails(data);
    } catch {
      // Ignore transient modal error
    } finally {
      setDetailsLoading(false);
    }
  };

  return (
    <div>
      <div style={{ marginBottom: '24px' }}>
        <span className="eyebrow">Directory</span>
        <h1 className="heading-lg">User Management</h1>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="panel-card">
        {loading ? (
          <LoadingSpinner label="Loading registered users..." />
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Joined</th>
                  <th>Orders</th>
                  <th>Total Spent</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id}>
                    <td style={{ fontWeight: 600 }}>{u.name}</td>
                    <td>{u.email}</td>
                    <td>
                      <span className={`badge ${u.role === 'admin' ? 'badge-shipped' : 'badge-processing'}`}>
                        {u.role}
                      </span>
                    </td>
                    <td>{formatDate(u.createdAt)}</td>
                    <td>{u.orderCount ?? 0}</td>
                    <td style={{ fontWeight: 600 }}>{formatCurrency(u.totalSpent ?? 0)}</td>
                    <td>
                      <button
                        type="button"
                        onClick={() => handleInspectUser(u._id)}
                        className="btn btn-sm btn-outline"
                      >
                        <Eye size={14} /> View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {(selectedDetails || detailsLoading) && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-content">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
              <h2 className="heading-md">Customer Profile &amp; Orders</h2>
              <button
                type="button"
                onClick={() => setSelectedDetails(null)}
                className="btn-ghost"
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            {detailsLoading ? (
              <LoadingSpinner label="Loading customer history..." />
            ) : (
              <div>
                <div style={{ background: 'var(--bg-surface)', padding: '16px', borderRadius: 'var(--radius-sm)', marginBottom: '18px', fontSize: '0.9rem' }}>
                  <div><strong>Name:</strong> {selectedDetails.user.name}</div>
                  <div><strong>Email:</strong> {selectedDetails.user.email}</div>
                  <div><strong>Role:</strong> {selectedDetails.user.role}</div>
                  <div><strong>Phone:</strong> {selectedDetails.user.phone || '—'}</div>
                  <div><strong>Joined:</strong> {formatDate(selectedDetails.user.createdAt)}</div>
                </div>

                <h3 style={{ fontWeight: 600, marginBottom: '10px' }}>
                  Order History ({selectedDetails.orders.length})
                </h3>
                {selectedDetails.orders.length === 0 ? (
                  <p className="text-muted">No orders placed by this user yet.</p>
                ) : (
                  <div className="table-responsive">
                    <table className="data-table" style={{ minWidth: '420px' }}>
                      <thead>
                        <tr>
                          <th>Order</th>
                          <th>Date</th>
                          <th>Status</th>
                          <th>Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedDetails.orders.map((ord) => (
                          <tr key={ord._id}>
                            <td style={{ fontWeight: 600 }}>#{ord._id.slice(-8).toUpperCase()}</td>
                            <td>{formatDate(ord.createdAt)}</td>
                            <td>
                              <span className={`badge badge-${ord.orderStatus}`}>{ord.orderStatus}</span>
                            </td>
                            <td style={{ fontWeight: 600 }}>{formatCurrency(ord.totalAmount)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminUsersPage;
