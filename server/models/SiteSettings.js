const mongoose = require('mongoose');

const siteSettingsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: 'default',
      unique: true,
    },
    brandName: {
      type: String,
      default: 'AERA',
      trim: true,
      maxlength: 40,
    },
    tagline: {
      type: String,
      default: 'Pure hydration, intelligently engineered.',
      trim: true,
      maxlength: 160,
    },
    announcementEnabled: {
      type: Boolean,
      default: true,
    },
    announcementText: {
      type: String,
      default: 'Complimentary Express Shipping Over $100 · 280nm PureVis™ UV-C Sanitization · 2-Year Hardware Warranty',
      trim: true,
      maxlength: 240,
    },
    supportEmail: {
      type: String,
      default: 'support@aerapure.com',
      trim: true,
    },
    supportPhone: {
      type: String,
      default: '+1 (800) 555-0194 (Mon–Fri, 9am–6pm PST)',
      trim: true,
    },
    studioAddress: {
      type: String,
      default: '450 Townsend Street, San Francisco, CA',
      trim: true,
    },
    freeShippingThreshold: {
      type: Number,
      default: 100,
      min: 0,
    },
    shippingFee: {
      type: Number,
      default: 10,
      min: 0,
    },
    taxRatePercent: {
      type: Number,
      default: 8,
      min: 0,
      max: 50,
    },
    showNewsletter: {
      type: Boolean,
      default: true,
    },
    showSustainability: {
      type: Boolean,
      default: true,
    },
    maintenanceBanner: {
      type: String,
      default: '',
      trim: true,
      maxlength: 240,
    },
    footerNote: {
      type: String,
      default: 'Crafted with medical-grade 18/8 stainless steel & 280nm UV-C engineering.',
      trim: true,
      maxlength: 200,
    },
  },
  {
    timestamps: true,
  }
);

siteSettingsSchema.statics.getSingleton = async function () {
  let settings = await this.findOne({ key: 'default' });
  if (!settings) {
    settings = await this.create({ key: 'default' });
  }
  return settings;
};

module.exports = mongoose.model('SiteSettings', siteSettingsSchema);
