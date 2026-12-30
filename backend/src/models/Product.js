import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true
    },
    description: {
      type: String,
      required: [true, 'Product description is required'],
      trim: true
    },
    price: {
      type: Number,
      required: [true, 'Product price is required'],
      min: [0, 'Price must be a positive number']
    },
    oldPrice: {
      type: Number,
      default: 0
    },
    category: {
      type: String,
      required: [true, 'Product category is required'],
      trim: true
    },
    categoryName: {
      type: String,
      trim: true
    },
    imageUrl: {
      type: String,
      required: [true, 'Image URL is required'],
      trim: true
    },
    stock: {
      type: Number,
      required: [true, 'Stock quantity is required'],
      default: 10,
      min: [0, 'Stock cannot be negative']
    },
    weight: {
      type: String,
      default: '1 kg'
    },
    packaging: {
      type: String,
      default: '1kg'
    },
    unitPriceDesc: {
      type: String
    },
    rating: {
      type: Number,
      default: 4.8,
      min: 0,
      max: 5
    },
    reviewsCount: {
      type: Number,
      default: 0
    },
    badge: {
      type: String,
      default: null
    },
    badgeType: {
      type: String,
      default: null
    },
    origin: {
      type: String,
      default: 'Algérie'
    },
    originCode: {
      type: String,
      default: 'dz'
    },
    isAlgerian: {
      type: Boolean,
      default: true
    },
    temperature: {
      type: String,
      default: '-18°C'
    },
    inStock: {
      type: Boolean,
      default: true
    },
    discountPercent: {
      type: Number,
      default: 0
    },
    isOrganic: {
      type: Boolean,
      default: false
    },
    nutrition: {
      calories: { type: String, default: '' },
      vitamineC: { type: String, default: '' },
      sucre: { type: String, default: '' },
      fibres: { type: String, default: '' }
    },
    prepTip: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (doc, ret) => {
        ret.id = ret._id.toString();
        // Ensure both imageUrl and image are populated for frontend compatibility
        ret.image = ret.imageUrl;
        ret.stockCount = ret.stock;
        delete ret.__v;
        return ret;
      }
    },
    toObject: { virtuals: true }
  }
);

// Pre-save hook to keep image/imageUrl and stock/stockCount synchronized
productSchema.pre('validate', function (next) {
  if (!this.imageUrl && this.image) {
    this.imageUrl = this.image;
  }
  if (this.stock === undefined && this.stockCount !== undefined) {
    this.stock = this.stockCount;
  }
  if (this.stock !== undefined) {
    this.inStock = this.stock > 0;
  }
  next();
});

const Product = mongoose.model('Product', productSchema);

export default Product;
