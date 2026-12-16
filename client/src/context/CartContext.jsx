import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { AuthContext } from './AuthContext';
import { useToast } from './ToastContext';
import {
  addCartItem,
  clearRemoteCart,
  fetchCart,
  removeCartItem,
  updateCartItem,
} from '../services/cartService';
import { getApiErrorMessage } from '../utils/validators';

export const CartContext = createContext(null);

const GUEST_CART_KEY = 'aera_guest_cart';

const readGuestCart = () => {
  try {
    const raw = localStorage.getItem(GUEST_CART_KEY);
    if (!raw) return { items: [], totalPrice: 0 };
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed.items) ? parsed : { items: [], totalPrice: 0 };
  } catch {
    return { items: [], totalPrice: 0 };
  }
};

const writeGuestCart = (items) => {
  const totalPrice = Number(
    items.reduce((sum, item) => sum + Number(item.price || 0) * item.quantity, 0).toFixed(2)
  );
  const payload = { items, totalPrice };
  localStorage.setItem(GUEST_CART_KEY, JSON.stringify(payload));
  return payload;
};

export const CartProvider = ({ children }) => {
  const { isAuthenticated, loading: authLoading } = useContext(AuthContext);
  const { showToast } = useToast();
  const [cart, setCart] = useState({ items: [], totalPrice: 0 });
  const [cartLoading, setCartLoading] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const openDrawer = useCallback(() => setDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  const syncAndLoadCart = useCallback(async () => {
    if (authLoading) return;

    if (!isAuthenticated) {
      setCart(readGuestCart());
      return;
    }

    setCartLoading(true);
    try {
      const guestCart = readGuestCart();
      if (guestCart.items.length > 0) {
        for (const item of guestCart.items) {
          const productId = item.product?._id || item.product;
          if (!productId) continue;
          try {
            await addCartItem({
              productId,
              quantity: item.quantity,
              color: item.color || '',
            });
          } catch {
            // Skip items that became unavailable or exceed remaining stock
          }
        }
        localStorage.removeItem(GUEST_CART_KEY);
      }

      const data = await fetchCart();
      setCart(data.cart || { items: [], totalPrice: 0 });
    } catch (error) {
      showToast(getApiErrorMessage(error, 'Could not load your cart.'), 'error');
    } finally {
      setCartLoading(false);
    }
  }, [isAuthenticated, authLoading, showToast]);

  useEffect(() => {
    syncAndLoadCart();
  }, [syncAndLoadCart]);

  const addToCart = async (product, quantity = 1, color = '') => {
    if (!product || product.stock < 1) {
      showToast('This product is currently out of stock.', 'error');
      return false;
    }

    const chosenColor = color || product.colors?.[0] || 'Obsidian Black';

    if (isAuthenticated) {
      try {
        const data = await addCartItem({
          productId: product._id,
          quantity,
          color: chosenColor,
        });
        setCart(data.cart);
        setDrawerOpen(true);
        return true;
      } catch (error) {
        showToast(getApiErrorMessage(error, 'Could not add item to cart.'), 'error');
        return false;
      }
    }

    const current = readGuestCart().items;
    const totalForProduct = current
      .filter((i) => (i.product?._id || i.product) === product._id)
      .reduce((sum, i) => sum + i.quantity, 0);

    if (totalForProduct + quantity > product.stock) {
      showToast(`Only ${product.stock} unit(s) available in stock.`, 'error');
      return false;
    }

    const idx = current.findIndex(
      (i) => (i.product?._id || i.product) === product._id && i.color === chosenColor
    );

    if (idx > -1) {
      current[idx].quantity += quantity;
      current[idx].price = product.price;
      current[idx].product = product;
    } else {
      current.push({
        product,
        quantity,
        color: chosenColor,
        price: product.price,
      });
    }

    const updated = writeGuestCart(current);
    setCart(updated);
    setDrawerOpen(true);
    return true;
  };

  const updateQuantity = async (productId, quantity, color = '') => {
    if (isAuthenticated) {
      try {
        const data = await updateCartItem(productId, { quantity, color });
        setCart(data.cart);
      } catch (error) {
        showToast(getApiErrorMessage(error, 'Failed to update quantity.'), 'error');
      }
      return;
    }

    const current = readGuestCart().items;
    const idx = current.findIndex(
      (i) => (i.product?._id || i.product) === productId && (!color || i.color === color)
    );
    if (idx === -1) return;

    if (quantity <= 0) {
      current.splice(idx, 1);
    } else {
      const maxStock = current[idx].product?.stock ?? 99;
      if (quantity > maxStock) {
        showToast(`Only ${maxStock} unit(s) available in stock.`, 'error');
        return;
      }
      current[idx].quantity = quantity;
    }
    setCart(writeGuestCart(current));
  };

  const removeFromCart = async (productId, color = '') => {
    if (isAuthenticated) {
      try {
        const data = await removeCartItem(productId, color);
        setCart(data.cart);
        showToast('Item removed from bag.');
      } catch (error) {
        showToast(getApiErrorMessage(error, 'Failed to remove item.'), 'error');
      }
      return;
    }

    const current = readGuestCart().items.filter((i) => {
      const idMatch = (i.product?._id || i.product) === productId;
      if (!idMatch) return true;
      return color ? i.color !== color : false;
    });
    setCart(writeGuestCart(current));
    showToast('Item removed from bag.');
  };

  const clearCart = async () => {
    if (isAuthenticated) {
      try {
        await clearRemoteCart();
      } catch {
        // Ignore if already empty
      }
    } else {
      localStorage.removeItem(GUEST_CART_KEY);
    }
    setCart({ items: [], totalPrice: 0 });
  };

  const itemCount = cart.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        cartLoading,
        itemCount,
        drawerOpen,
        openDrawer,
        closeDrawer,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        refreshCart: syncAndLoadCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
