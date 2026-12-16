const Cart = require('../models/Cart');
const Product = require('../models/Product');
const { asyncHandler, isValidObjectId, createError } = require('../middleware/validateMiddleware');

const populateAndSyncCart = async (cart) => {
  await cart.populate('items.product', 'name price images stock category colors');

  let changed = false;
  const validItems = [];

  for (const item of cart.items) {
    if (!item.product) {
      changed = true;
      continue;
    }
    if (item.price !== item.product.price) {
      item.price = item.product.price;
      changed = true;
    }
    validItems.push(item);
  }

  if (changed) {
    cart.items = validItems;
  }

  const prevTotal = cart.totalPrice;
  cart.recalculateTotal();
  if (changed || prevTotal !== cart.totalPrice) {
    await cart.save();
  }

  return cart;
};

// @desc    Get current user's cart
// @route   GET /api/cart
// @access  Private
const getCart = asyncHandler(async (req, res) => {
  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    cart = await Cart.create({ user: req.user._id, items: [], totalPrice: 0 });
  }

  await populateAndSyncCart(cart);

  res.status(200).json({
    success: true,
    cart,
  });
});

// @desc    Add product to cart
// @route   POST /api/cart
// @access  Private
const addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity = 1, color = '' } = req.body;

  if (!isValidObjectId(productId)) {
    throw createError('Invalid product ID.', 400);
  }

  const qty = parseInt(quantity, 10);
  if (Number.isNaN(qty) || qty < 1) {
    throw createError('Quantity must be at least 1.', 400);
  }

  const product = await Product.findById(productId);
  if (!product) {
    throw createError('Product not found.', 404);
  }
  if (product.stock < 1) {
    throw createError(`${product.name} is currently out of stock.`, 400);
  }

  const selectedColor = String(color || product.colors?.[0] || '').trim();

  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    cart = new Cart({ user: req.user._id, items: [], totalPrice: 0 });
  }

  const existingIndex = cart.items.findIndex(
    (item) => item.product.toString() === productId && item.color === selectedColor
  );

  const totalForProduct = cart.items
    .filter((item) => item.product.toString() === productId)
    .reduce((sum, item) => sum + item.quantity, 0);

  if (totalForProduct + qty > product.stock) {
    throw createError(
      `Only ${product.stock} unit(s) of ${product.name} available in stock.`,
      400
    );
  }

  if (existingIndex > -1) {
    cart.items[existingIndex].quantity += qty;
    cart.items[existingIndex].price = product.price;
  } else {
    cart.items.push({
      product: product._id,
      quantity: qty,
      color: selectedColor,
      price: product.price,
    });
  }

  cart.recalculateTotal();
  await cart.save();
  await populateAndSyncCart(cart);

  res.status(200).json({
    success: true,
    message: `${product.name} added to cart.`,
    cart,
  });
});

// @desc    Update quantity of a cart item
// @route   PUT /api/cart/:productId
// @access  Private
const updateCartItem = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const { quantity, color = '' } = req.body;

  if (!isValidObjectId(productId)) {
    throw createError('Invalid product ID.', 400);
  }

  const qty = parseInt(quantity, 10);
  if (Number.isNaN(qty)) {
    throw createError('Valid quantity is required.', 400);
  }

  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    throw createError('Cart not found.', 404);
  }

  const normalizedColor = String(color || '').trim();
  const itemIndex = cart.items.findIndex(
    (item) =>
      item.product.toString() === productId &&
      (normalizedColor ? item.color === normalizedColor : true)
  );

  if (itemIndex === -1) {
    throw createError('Item not found in cart.', 404);
  }

  if (qty <= 0) {
    cart.items.splice(itemIndex, 1);
  } else {
    const product = await Product.findById(productId);
    if (!product) {
      cart.items.splice(itemIndex, 1);
      cart.recalculateTotal();
      await cart.save();
      throw createError('Product no longer exists and was removed from your cart.', 404);
    }

    const otherColorsQty = cart.items
      .filter((item, idx) => item.product.toString() === productId && idx !== itemIndex)
      .reduce((sum, item) => sum + item.quantity, 0);

    if (otherColorsQty + qty > product.stock) {
      throw createError(
        `Only ${product.stock} unit(s) of ${product.name} available in stock.`,
        400
      );
    }

    cart.items[itemIndex].quantity = qty;
    cart.items[itemIndex].price = product.price;
  }

  cart.recalculateTotal();
  await cart.save();
  await populateAndSyncCart(cart);

  res.status(200).json({
    success: true,
    message: 'Cart updated.',
    cart,
  });
});

// @desc    Remove item from cart
// @route   DELETE /api/cart/:productId
// @access  Private
const removeCartItem = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const color = req.query.color || req.body?.color || '';

  if (!isValidObjectId(productId)) {
    throw createError('Invalid product ID.', 400);
  }

  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    throw createError('Cart not found.', 404);
  }

  const normalizedColor = String(color).trim();
  const initialLength = cart.items.length;

  cart.items = cart.items.filter((item) => {
    if (item.product.toString() !== productId) return true;
    if (normalizedColor) return item.color !== normalizedColor;
    return false;
  });

  if (cart.items.length === initialLength) {
    throw createError('Item not found in cart.', 404);
  }

  cart.recalculateTotal();
  await cart.save();
  await populateAndSyncCart(cart);

  res.status(200).json({
    success: true,
    message: 'Item removed from cart.',
    cart,
  });
});

// @desc    Clear entire cart
// @route   DELETE /api/cart
// @access  Private
const clearCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  if (cart) {
    cart.items = [];
    cart.totalPrice = 0;
    await cart.save();
  }

  res.status(200).json({
    success: true,
    message: 'Cart cleared.',
    cart: cart || { items: [], totalPrice: 0 },
  });
});

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
};
