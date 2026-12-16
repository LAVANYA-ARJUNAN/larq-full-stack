const Product = require('../models/Product');
const { asyncHandler, isValidObjectId, createError } = require('../middleware/validateMiddleware');

// @desc    Get all products with search, filter, sort, pagination
// @route   GET /api/products
// @access  Public
const getProducts = asyncHandler(async (req, res) => {
  const {
    search = '',
    category = '',
    minPrice,
    maxPrice,
    sort = 'popularity',
    featured,
    bestSeller,
    page = 1,
    limit = 12,
  } = req.query;

  const query = {};

  if (search && String(search).trim()) {
    const regex = new RegExp(String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    query.$or = [
      { name: regex },
      { shortDescription: regex },
      { description: regex },
      { category: regex },
    ];
  }

  if (category && category !== 'All') {
    query.category = category;
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    query.price = {};
    if (minPrice !== undefined && minPrice !== '' && !Number.isNaN(Number(minPrice))) {
      query.price.$gte = Number(minPrice);
    }
    if (maxPrice !== undefined && maxPrice !== '' && !Number.isNaN(Number(maxPrice))) {
      query.price.$lte = Number(maxPrice);
    }
    if (Object.keys(query.price).length === 0) {
      delete query.price;
    }
  }

  if (featured === 'true') {
    query.featured = true;
  }
  if (bestSeller === 'true') {
    query.bestSeller = true;
  }

  const sortMap = {
    popularity: { popularity: -1, createdAt: -1 },
    price_asc: { price: 1, createdAt: -1 },
    price_desc: { price: -1, createdAt: -1 },
    newest: { createdAt: -1 },
  };
  const sortOption = sortMap[sort] || sortMap.popularity;

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 12));
  const skip = (pageNum - 1) * limitNum;

  const [products, total, categories] = await Promise.all([
    Product.find(query).sort(sortOption).skip(skip).limit(limitNum),
    Product.countDocuments(query),
    Product.distinct('category'),
  ]);

  res.status(200).json({
    success: true,
    products,
    categories: categories.sort(),
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      pages: Math.max(1, Math.ceil(total / limitNum)),
    },
  });
});

// @desc    Get single product by ID along with related products
// @route   GET /api/products/:id
// @access  Public
const getProductById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    throw createError('Invalid product ID.', 400);
  }

  const product = await Product.findById(id);
  if (!product) {
    throw createError('Product not found.', 404);
  }

  const relatedProducts = await Product.find({
    _id: { $ne: product._id },
    category: product.category,
  })
    .sort({ popularity: -1 })
    .limit(4);

  res.status(200).json({
    success: true,
    product,
    relatedProducts,
  });
});

// @desc    Create a new product
// @route   POST /api/products
// @access  Private/Admin
const createProduct = asyncHandler(async (req, res) => {
  const {
    name,
    shortDescription,
    description,
    price,
    images,
    category,
    colors,
    stock,
    specifications,
    featured,
    bestSeller,
  } = req.body;

  if (!name || !description || price === undefined || !category) {
    throw createError('Name, description, price, and category are required.', 400);
  }

  const parsedPrice = Number(price);
  const parsedStock = Number(stock ?? 0);
  if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
    throw createError('Price must be a non-negative number.', 400);
  }
  if (Number.isNaN(parsedStock) || parsedStock < 0) {
    throw createError('Stock must be a non-negative integer.', 400);
  }

  const imageList = Array.isArray(images)
    ? images.map((img) => String(img).trim()).filter(Boolean)
    : typeof images === 'string'
      ? images.split(',').map((s) => s.trim()).filter(Boolean)
      : [];

  if (imageList.length === 0) {
    throw createError('At least one product image URL is required.', 400);
  }

  const colorList = Array.isArray(colors)
    ? colors.map((c) => String(c).trim()).filter(Boolean)
    : typeof colors === 'string'
      ? colors.split(',').map((s) => s.trim()).filter(Boolean)
      : ['Obsidian Black'];

  const product = await Product.create({
    name: String(name).trim(),
    shortDescription: shortDescription ? String(shortDescription).trim() : '',
    description: String(description).trim(),
    price: parsedPrice,
    images: imageList,
    category: String(category).trim(),
    colors: colorList.length > 0 ? colorList : ['Obsidian Black'],
    stock: parsedStock,
    specifications: specifications && typeof specifications === 'object' ? specifications : {},
    featured: Boolean(featured),
    bestSeller: Boolean(bestSeller),
  });

  res.status(201).json({
    success: true,
    message: 'Product created successfully.',
    product,
  });
});

// @desc    Update an existing product
// @route   PUT /api/products/:id
// @access  Private/Admin
const updateProduct = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    throw createError('Invalid product ID.', 400);
  }

  const product = await Product.findById(id);
  if (!product) {
    throw createError('Product not found.', 404);
  }

  const {
    name,
    shortDescription,
    description,
    price,
    images,
    category,
    colors,
    stock,
    specifications,
    featured,
    bestSeller,
  } = req.body;

  if (name !== undefined) product.name = String(name).trim();
  if (shortDescription !== undefined) product.shortDescription = String(shortDescription).trim();
  if (description !== undefined) product.description = String(description).trim();

  if (price !== undefined) {
    const parsedPrice = Number(price);
    if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
      throw createError('Price must be a non-negative number.', 400);
    }
    product.price = parsedPrice;
  }

  if (stock !== undefined) {
    const parsedStock = Number(stock);
    if (Number.isNaN(parsedStock) || parsedStock < 0) {
      throw createError('Stock must be a non-negative integer.', 400);
    }
    product.stock = parsedStock;
  }

  if (images !== undefined) {
    const imageList = Array.isArray(images)
      ? images.map((img) => String(img).trim()).filter(Boolean)
      : typeof images === 'string'
        ? images.split(',').map((s) => s.trim()).filter(Boolean)
        : [];
    if (imageList.length === 0) {
      throw createError('At least one product image URL is required.', 400);
    }
    product.images = imageList;
  }

  if (category !== undefined) product.category = String(category).trim();

  if (colors !== undefined) {
    const colorList = Array.isArray(colors)
      ? colors.map((c) => String(c).trim()).filter(Boolean)
      : typeof colors === 'string'
        ? colors.split(',').map((s) => s.trim()).filter(Boolean)
        : [];
    if (colorList.length > 0) product.colors = colorList;
  }

  if (specifications !== undefined && typeof specifications === 'object') {
    product.specifications = specifications;
  }

  if (featured !== undefined) product.featured = Boolean(featured);
  if (bestSeller !== undefined) product.bestSeller = Boolean(bestSeller);

  const updated = await product.save();

  res.status(200).json({
    success: true,
    message: 'Product updated successfully.',
    product: updated,
  });
});

// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Private/Admin
const deleteProduct = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    throw createError('Invalid product ID.', 400);
  }

  const product = await Product.findByIdAndDelete(id);
  if (!product) {
    throw createError('Product not found.', 404);
  }

  res.status(200).json({
    success: true,
    message: 'Product deleted successfully.',
  });
});

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
