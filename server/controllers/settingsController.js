const SiteSettings = require('../models/SiteSettings');
const { asyncHandler, isValidEmail, createError } = require('../middleware/validateMiddleware');

// @desc    Get public website settings
// @route   GET /api/settings
// @access  Public
const getPublicSettings = asyncHandler(async (req, res) => {
  const settings = await SiteSettings.getSingleton();
  res.status(200).json({
    success: true,
    settings,
  });
});

// @desc    Update website settings
// @route   PUT /api/admin/settings
// @access  Private/Admin
const updateSettings = asyncHandler(async (req, res) => {
  const settings = await SiteSettings.getSingleton();

  const {
    brandName,
    tagline,
    announcementEnabled,
    announcementText,
    supportEmail,
    supportPhone,
    studioAddress,
    freeShippingThreshold,
    shippingFee,
    taxRatePercent,
    showNewsletter,
    showSustainability,
    maintenanceBanner,
    footerNote,
  } = req.body;

  if (brandName !== undefined) {
    const trimmed = String(brandName).trim();
    if (!trimmed) throw createError('Brand name cannot be empty.', 400);
    settings.brandName = trimmed;
  }

  if (tagline !== undefined) settings.tagline = String(tagline).trim();
  if (announcementEnabled !== undefined) settings.announcementEnabled = Boolean(announcementEnabled);
  if (announcementText !== undefined) settings.announcementText = String(announcementText).trim();

  if (supportEmail !== undefined) {
    if (!isValidEmail(supportEmail)) {
      throw createError('Please provide a valid support email address.', 400);
    }
    settings.supportEmail = String(supportEmail).trim().toLowerCase();
  }

  if (supportPhone !== undefined) settings.supportPhone = String(supportPhone).trim();
  if (studioAddress !== undefined) settings.studioAddress = String(studioAddress).trim();

  if (freeShippingThreshold !== undefined) {
    const val = Number(freeShippingThreshold);
    if (Number.isNaN(val) || val < 0) {
      throw createError('Free shipping threshold must be a non-negative number.', 400);
    }
    settings.freeShippingThreshold = val;
  }

  if (shippingFee !== undefined) {
    const val = Number(shippingFee);
    if (Number.isNaN(val) || val < 0) {
      throw createError('Shipping fee must be a non-negative number.', 400);
    }
    settings.shippingFee = val;
  }

  if (taxRatePercent !== undefined) {
    const val = Number(taxRatePercent);
    if (Number.isNaN(val) || val < 0 || val > 50) {
      throw createError('Tax rate percentage must be between 0 and 50.', 400);
    }
    settings.taxRatePercent = val;
  }

  if (showNewsletter !== undefined) settings.showNewsletter = Boolean(showNewsletter);
  if (showSustainability !== undefined) settings.showSustainability = Boolean(showSustainability);
  if (maintenanceBanner !== undefined) settings.maintenanceBanner = String(maintenanceBanner).trim();
  if (footerNote !== undefined) settings.footerNote = String(footerNote).trim();

  const updated = await settings.save();

  res.status(200).json({
    success: true,
    message: 'Website settings updated successfully.',
    settings: updated,
  });
});

// @desc    Reset website settings to defaults
// @route   POST /api/admin/settings/reset
// @access  Private/Admin
const resetSettings = asyncHandler(async (req, res) => {
  await SiteSettings.deleteMany({ key: 'default' });
  const settings = await SiteSettings.getSingleton();

  res.status(200).json({
    success: true,
    message: 'Website settings restored to defaults.',
    settings,
  });
});

module.exports = {
  getPublicSettings,
  updateSettings,
  resetSettings,
};
