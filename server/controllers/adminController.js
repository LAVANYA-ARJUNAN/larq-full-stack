const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');
const { asyncHandler, isValidObjectId, createError } = require('../middleware/validateMiddleware');

// @desc    Get admin dashboard overview metrics
// @route   GET /api/admin/dashboard
// @access  Private/Admin
const getDashboardStats = asyncHandler(async (req, res) => {
  const [
    totalProducts,
    totalUsers,
    totalOrders,
    salesAgg,
    recentOrders,
    lowStockProducts,
  ] = await Promise.all([
    Product.countDocuments(),
    User.countDocuments(),
    Order.countDocuments(),
    Order.aggregate([
      { $match: { orderStatus: { $ne: 'cancelled' } } },
      { $group: { _id: null, totalSales: { $sum: '$totalAmount' } } },
    ]),
    Order.find()
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .limit(6),
    Product.find({ stock: { $lte: 10 } })
      .select('name stock price category')
      .sort({ stock: 1 })
      .limit(5),
  ]);

  const totalSales = Number((salesAgg[0]?.totalSales || 0).toFixed(2));

  res.status(200).json({
    success: true,
    stats: {
      totalProducts,
      totalUsers,
      totalOrders,
      totalSales,
    },
    recentOrders,
    lowStockProducts,
  });
});

// @desc    Get all registered users with order summaries
// @route   GET /api/admin/users
// @access  Private/Admin
const getUsers = asyncHandler(async (req, res) => {
  const [users, orderStats] = await Promise.all([
    User.find().select('-password').sort({ createdAt: -1 }),
    Order.aggregate([
      {
        $group: {
          _id: '$user',
          orderCount: { $sum: 1 },
          totalSpent: { $sum: '$totalAmount' },
        },
      },
    ]),
  ]);

  const statsMap = new Map(
    orderStats.map((stat) => [
      String(stat._id),
      { orderCount: stat.orderCount, totalSpent: Number(stat.totalSpent.toFixed(2)) },
    ])
  );

  const enrichedUsers = users.map((u) => {
    const stats = statsMap.get(String(u._id)) || { orderCount: 0, totalSpent: 0 };
    return {
      ...u.toObject(),
      orderCount: stats.orderCount,
      totalSpent: stats.totalSpent,
    };
  });

  res.status(200).json({
    success: true,
    users: enrichedUsers,
  });
});

// @desc    Get single user details and their order history
// @route   GET /api/admin/users/:id
// @access  Private/Admin
const getUserDetails = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    throw createError('Invalid user ID.', 400);
  }

  const user = await User.findById(id).select('-password');
  if (!user) {
    throw createError('User not found.', 404);
  }

  const orders = await Order.find({ user: id }).sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    user,
    orders,
  });
});

// @desc    Get all orders for admin management
// @route   GET /api/admin/orders
// @access  Private/Admin
const getAllOrders = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const query = status && status !== 'all' ? { orderStatus: status } : {};

  const orders = await Order.find(query)
    .populate('user', 'name email')
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    orders,
  });
});

// @desc    Update order status
// @route   PUT /api/admin/orders/:id/status
// @access  Private/Admin
const updateOrderStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { orderStatus } = req.body;

  if (!isValidObjectId(id)) {
    throw createError('Invalid order ID.', 400);
  }

  const allowedStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
  if (!allowedStatuses.includes(orderStatus)) {
    throw createError(
      `Invalid status. Must be one of: ${allowedStatuses.join(', ')}`,
      400
    );
  }

  const order = await Order.findById(id).populate('user', 'name email');
  if (!order) {
    throw createError('Order not found.', 404);
  }

  order.orderStatus = orderStatus;
  await order.save();

  res.status(200).json({
    success: true,
    message: `Order status updated to ${orderStatus}.`,
    order,
  });
});

module.exports = {
  getDashboardStats,
  getUsers,
  getUserDetails,
  getAllOrders,
  updateOrderStatus,
};
