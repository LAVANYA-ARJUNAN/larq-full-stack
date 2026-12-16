const express = require('express');
const {
  getDashboardStats,
  getUsers,
  getUserDetails,
  getAllOrders,
  updateOrderStatus,
} = require('../controllers/adminController');
const { updateSettings, resetSettings } = require('../controllers/settingsController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, adminOnly);

router.get('/dashboard', getDashboardStats);
router.get('/users', getUsers);
router.get('/users/:id', getUserDetails);
router.get('/orders', getAllOrders);
router.put('/orders/:id/status', updateOrderStatus);
router.put('/settings', updateSettings);
router.post('/settings/reset', resetSettings);

module.exports = router;
