const mongoose = require('mongoose');

const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const isValidEmail = (email) => /^\S+@\S+\.\S+$/.test(String(email || '').trim());

const createError = (message, statusCode = 400) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
};

module.exports = {
  asyncHandler,
  isValidObjectId,
  isValidEmail,
  createError,
};
