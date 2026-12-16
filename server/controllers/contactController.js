const ContactMessage = require('../models/ContactMessage');
const { asyncHandler, isValidEmail, createError } = require('../middleware/validateMiddleware');

// @desc    Submit contact form message
// @route   POST /api/contact
// @access  Public
const submitContact = asyncHandler(async (req, res) => {
  const { name, email, subject, message } = req.body;

  if (!name || String(name).trim().length < 2) {
    throw createError('Please enter your name (at least 2 characters).', 400);
  }
  if (!isValidEmail(email)) {
    throw createError('Please enter a valid email address.', 400);
  }
  if (!subject || String(subject).trim().length < 3) {
    throw createError('Please enter a subject.', 400);
  }
  if (!message || String(message).trim().length < 10) {
    throw createError('Message must be at least 10 characters.', 400);
  }

  const saved = await ContactMessage.create({
    name: String(name).trim(),
    email: String(email).trim().toLowerCase(),
    subject: String(subject).trim(),
    message: String(message).trim(),
  });

  res.status(201).json({
    success: true,
    message: 'Thank you for reaching out. Our concierge team will respond within 24 hours.',
    contact: {
      _id: saved._id,
      createdAt: saved.createdAt,
    },
  });
});

module.exports = { submitContact };
