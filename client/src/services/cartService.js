import api from './api';

export const fetchCart = async () => {
  const { data } = await api.get('/cart');
  return data;
};

export const addCartItem = async (payload) => {
  const { data } = await api.post('/cart', payload);
  return data;
};

export const updateCartItem = async (productId, payload) => {
  const { data } = await api.put(`/cart/${productId}`, payload);
  return data;
};

export const removeCartItem = async (productId, color = '') => {
  const { data } = await api.delete(`/cart/${productId}`, {
    params: color ? { color } : {},
  });
  return data;
};

export const clearRemoteCart = async () => {
  const { data } = await api.delete('/cart');
  return data;
};
