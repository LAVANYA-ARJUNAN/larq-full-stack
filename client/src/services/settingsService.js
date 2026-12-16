import api from './api';

export const fetchPublicSettings = async () => {
  const { data } = await api.get('/settings');
  return data;
};

export const updateAdminSettings = async (payload) => {
  const { data } = await api.put('/admin/settings', payload);
  return data;
};

export const resetAdminSettings = async () => {
  const { data } = await api.post('/admin/settings/reset');
  return data;
};
