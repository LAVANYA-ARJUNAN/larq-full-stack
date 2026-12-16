const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const SiteSettings = require('../models/SiteSettings');
const { asyncHandler, isValidObjectId, isValidEmail, createError } = require('../middleware/validateMiddleware');

// @desc    Create a new order (validates prices & stock strictly on server)
// @route   POST /api/orders
// @access  Private
const createOrder = asyncHandler(async (req, res) => {
  const { shippingAddress, items: requestedItems, paymentMethod = 'Simulated Card' } = req.body;

  if (!shippingAddress || typeof shippingAddress !== 'object') {
    throw createError('Shipping address details are required.', 400);
  }

  const requiredFields = ['fullName', 'email', 'phone', 'address', 'city', 'state', 'postalCode'];
  for (const field of requiredFields) {
    if (!shippingAddress[field] || !String(shippingAddress[field]).trim()) {
      throw createError(`Shipping ${field} is required.`, 400);
    }
  }

  if (!isValidEmail(shippingAddress.email)) {
    throw createError('Please provide a valid shipping email address.', 400);
  }

  // Determine source items: explicit items payload or persisted user cart
  let sourceItems = Array.isArray(requestedItems) && requestedItems.length > 0 ? requestedItems : null;
  const userCart = await Cart.findOne({ user: req.user._id });

  if (!sourceItems) {
    if (!userCart || userCart.items.length === 0) {
      throw createError('Your cart is empty.', 400);
    }
    sourceItems = userCart.items.map((item) => ({
      product: item.product,
      quantity: item.quantity,
      color: item.color,
    }));
  }

  const orderItems = [];
  const decremented = [];

  try {
    for (const rawItem of sourceItems) {
      const productId = rawItem.product?._id || rawItem.product || rawItem.productId;
      const qty = parseInt(rawItem.quantity, 10);

      if (!isValidObjectId(productId)) {
        throw createError('Invalid product in order.', 400);
      }
      if (Number.isNaN(qty) || qty < 1) {
        throw createError('Item quantity must be at least 1.', 400);
      }

      // Atomically decrement stock only if enough stock exists
      const updatedProduct = await Product.findOneAndUpdate(
        { _id: productId, stock: { $gte: qty } },
        { $inc: { stock: -qty, popularity: qty } },
        { new: true }
      );

      if (!updatedProduct) {
        const existing = await Product.findById(productId);
        if (!existing) {
          throw createError('One of the products in your order no longer exists.', 404);
        }
        throw createError(
          `Insufficient stock for ${existing.name}. Available: ${existing.stock}.`,
          409
        );
      }

      decremented.push({ productId: updatedProduct._id, qty });

      orderItems.push({
        product: updatedProduct._id,
        name: updatedProduct.name,
        image: updatedProduct.images[0] || '',
        color: String(rawItem.color || updatedProduct.colors?.[0] || '').trim(),
        price: updatedProduct.price,
        quantity: qty,
      });
    }
  } catch (err) {
    // Rollback stock changes if any subsequent item failed
    for (const entry of decremented) {
      await Product.findByIdAndUpdate(entry.productId, {
        $inc: { stock: entry.qty, popularity: -entry.qty },
      });
    }
    throw err;
  }

  const siteSettings = await SiteSettings.getSingleton();
  const freeThreshold = Number(siteSettings.freeShippingThreshold ?? 100);
  const baseShippingFee = Number(siteSettings.shippingFee ?? 10);
  const taxRate = Number(siteSettings.taxRatePercent ?? 8) / 100;

  const itemsPrice = Number(
    orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2)
  );
  const shippingPrice = itemsPrice >= freeThreshold ? 0 : baseShippingFee;
  const taxPrice = Number((itemsPrice * taxRate).toFixed(2));
  const totalAmount = Number((itemsPrice + shippingPrice + taxPrice).toFixed(2));

  const order = await Order.create({
    user: req.user._id,
    items: orderItems,
    shippingAddress: {
      fullName: String(shippingAddress.fullName).trim(),
      email: String(shippingAddress.email).trim().toLowerCase(),
      phone: String(shippingAddress.phone).trim(),
      address: String(shippingAddress.address).trim(),
      city: String(shippingAddress.city).trim(),
      state: String(shippingAddress.state).trim(),
      postalCode: String(shippingAddress.postalCode).trim(),
    },
    itemsPrice,
    shippingPrice,
    taxPrice,
    totalAmount,
    paymentMethod: String(paymentMethod).trim() || 'Simulated Card',
    paymentStatus: 'paid',
    orderStatus: 'pending',
  });

  if (userCart) {
    userCart.items = [];
    userCart.totalPrice = 0;
    await userCart.save();
  }

  res.status(201).json({
    success: true,
    message: 'Order placed successfully.',
    order,
  });
});

// @desc    Get authenticated user's orders
// @route   GET /api/orders/my-orders
// @access  Private
const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    orders,
  });
});

// @desc    Get single order by ID
// @route   GET /api/orders/:id
// @access  Private (owner or admin)
const getOrderById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    throw createError('Invalid order ID.', 400);
  }

  const order = await Order.findById(id).populate('user', 'name email');
  if (!order) {
    throw createError('Order not found.', 404);
  }

  const isOwner = order.user?._id?.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== 'admin') {
    throw createError('Not authorized to view this order.', 403);
  }

  res.status(200).json({
    success: true,
    order,
  });
});

module.exports = {
  createOrder,
  getMyOrders,
  getOrderById,
};
