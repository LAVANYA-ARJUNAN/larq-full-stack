import api from './api';

export const fetchDashboardStats = async () => {
  const { data } = await api.get('/admin/dashboard');
  return data;
};

export const fetchAdminUsers = async () => {
  const { data } = await api.get('/admin/users');
  return data;
};

export const fetchAdminUserDetails = async (id) => {
  const { data } = await api.get(`/admin/users/${id}`);
  return data;
};

export const fetchAdminOrders = async (status = 'all') => {
  const { data } = await api.get('/admin/orders', {
    params: status !== 'all' ? { status } : {},
  });
  return data;
};

export const updateOrderStatus = async (id, orderStatus) => {
  const { data } = await api.put(`/admin/orders/${id}/status`, { orderStatus });
  return data;
};
