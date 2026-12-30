import mongoose from 'mongoose';
import Product from '../models/Product.js';
import { memoryStore } from '../utils/inMemoryStore.js';

const isDBConnected = () => mongoose.connection.readyState === 1;

/**
 * @desc    Retrieve all products
 * @route   GET /api/products
 * @access  Public
 */
export const getProducts = async (req, res, next) => {
  try {
    const { category, search, minPrice, maxPrice, inStock } = req.query;

    if (isDBConnected()) {
      const query = {};

      if (category && category !== 'all') {
        query.category = category;
      }

      if (search && search.trim() !== '') {
        const regex = new RegExp(search.trim(), 'i');
        query.$or = [{ name: regex }, { description: regex }, { category: regex }];
      }

      if (minPrice !== undefined || maxPrice !== undefined) {
        query.price = {};
        if (minPrice !== undefined) query.price.$gte = Number(minPrice);
        if (maxPrice !== undefined) query.price.$lte = Number(maxPrice);
      }

      if (inStock !== undefined) {
        query.inStock = inStock === 'true';
      }

      const products = await Product.find(query).sort({ createdAt: -1 });
      return res.status(200).json(products);
    }

    // In-Memory Fallback
    let items = memoryStore.getProducts();

    if (category && category !== 'all') {
      items = items.filter((p) => p.category === category);
    }

    if (search && search.trim() !== '') {
      const q = search.toLowerCase().trim();
      items = items.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      );
    }

    if (minPrice !== undefined) {
      items = items.filter((p) => p.price >= Number(minPrice));
    }
    if (maxPrice !== undefined) {
      items = items.filter((p) => p.price <= Number(maxPrice));
    }
    if (inStock !== undefined) {
      items = items.filter((p) => p.inStock === (inStock === 'true'));
    }

    return res.status(200).json(items);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Retrieve one product by its ID
 * @route   GET /api/products/:id
 * @access  Public
 */
export const getProductById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({
        success: false,
        statusCode: 400,
        message: 'Product ID is required.'
      });
    }

    if (isDBConnected()) {
      let product = null;
      if (mongoose.Types.ObjectId.isValid(id)) {
        product = await Product.findById(id);
      }
      if (!product) {
        product = await Product.findOne({
          $or: [{ id: id }, { name: new RegExp(`^${id}$`, 'i') }]
        }).catch(() => null);
      }

      if (!product) {
        return res.status(404).json({
          success: false,
          statusCode: 404,
          message: `Product with ID '${id}' not found.`
        });
      }

      return res.status(200).json(product);
    }

    // In-memory fallback
    const product = memoryStore.getProductById(id);
    if (!product) {
      return res.status(404).json({
        success: false,
        statusCode: 404,
        message: `Product with ID '${id}' not found.`
      });
    }

    return res.status(200).json(product);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a product
 * @route   POST /api/products
 * @access  Protected (JWT or OAuth2 required)
 */
export const createProduct = async (req, res, next) => {
  try {
    const { name, description, price, category, imageUrl, image, stock, stockCount } = req.body;

    const finalImageUrl = imageUrl || image;
    const finalStock = stock !== undefined ? stock : stockCount !== undefined ? stockCount : 10;

    // Validation
    if (!name || !description || price === undefined || !category || !finalImageUrl) {
      return res.status(400).json({
        success: false,
        statusCode: 400,
        message: 'Invalid input. Required fields: name, description, price, category, imageUrl (or image).'
      });
    }

    if (isNaN(Number(price)) || Number(price) < 0) {
      return res.status(400).json({
        success: false,
        statusCode: 400,
        message: 'Price must be a valid positive number.'
      });
    }

    const newProductData = {
      ...req.body,
      name: name.trim(),
      description: description.trim(),
      price: Number(price),
      category: category.trim(),
      imageUrl: finalImageUrl.trim(),
      image: finalImageUrl.trim(),
      stock: Number(finalStock),
      stockCount: Number(finalStock),
      inStock: Number(finalStock) > 0
    };

    if (isDBConnected()) {
      const createdProduct = await Product.create(newProductData);
      return res.status(201).json(createdProduct);
    }

    const createdProduct = memoryStore.createProduct(newProductData);
    return res.status(201).json(createdProduct);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update a product
 * @route   PUT /api/products/:id
 * @access  Protected (JWT or OAuth2 required)
 */
export const updateProduct = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (isDBConnected()) {
      let product = null;
      if (mongoose.Types.ObjectId.isValid(id)) {
        product = await Product.findById(id);
      }
      if (!product) {
        product = await Product.findOne({ id }).catch(() => null);
      }

      if (!product) {
        return res.status(404).json({
          success: false,
          statusCode: 404,
          message: `Cannot update. Product with ID '${id}' not found.`
        });
      }

      if (req.body.imageUrl && !req.body.image) req.body.image = req.body.imageUrl;
      if (req.body.image && !req.body.imageUrl) req.body.imageUrl = req.body.image;
      if (req.body.stock !== undefined) {
        req.body.stockCount = req.body.stock;
        req.body.inStock = Number(req.body.stock) > 0;
      }

      const updated = await Product.findByIdAndUpdate(product._id, req.body, {
        new: true,
        runValidators: true
      });

      return res.status(200).json(updated);
    }

    const updated = memoryStore.updateProduct(id, req.body);
    if (!updated) {
      return res.status(404).json({
        success: false,
        statusCode: 404,
        message: `Cannot update. Product with ID '${id}' not found.`
      });
    }

    return res.status(200).json(updated);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a product
 * @route   DELETE /api/products/:id
 * @access  Protected (JWT or OAuth2 required)
 */
export const deleteProduct = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (isDBConnected()) {
      let product = null;
      if (mongoose.Types.ObjectId.isValid(id)) {
        product = await Product.findById(id);
      }
      if (!product) {
        product = await Product.findOne({ id }).catch(() => null);
      }

      if (!product) {
        return res.status(404).json({
          success: false,
          statusCode: 404,
          message: `Cannot delete. Product with ID '${id}' not found.`
        });
      }

      await Product.findByIdAndDelete(product._id);

      return res.status(200).json({
        success: true,
        statusCode: 200,
        message: `Product '${product.name}' (ID: ${product._id}) deleted successfully.`,
        deletedId: product._id
      });
    }

    const deleted = memoryStore.deleteProduct(id);
    if (!deleted) {
      return res.status(404).json({
        success: false,
        statusCode: 404,
        message: `Cannot delete. Product with ID '${id}' not found.`
      });
    }

    return res.status(200).json({
      success: true,
      statusCode: 200,
      message: `Product '${deleted.name}' deleted successfully.`,
      deletedId: id
    });
  } catch (error) {
    next(error);
  }
};
