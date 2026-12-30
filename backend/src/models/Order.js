import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema(
  {
    orderRef: {
      type: String,
      required: true,
      unique: true
    },
    customer: {
      fullName: { type: String, required: true },
      phone: { type: String, required: true },
      wilayaCode: { type: String, required: true },
      wilayaName: { type: String, default: '' },
      address: { type: String, required: true },
      deliveryNotes: { type: String, default: '' }
    },
    items: [
      {
        productId: { type: String },
        name: { type: String, required: true },
        price: { type: Number, required: true },
        quantity: { type: Number, required: true },
        imageUrl: { type: String }
      }
    ],
    subtotal: { type: Number, required: true },
    shippingFee: { type: Number, required: true, default: 0 },
    discountAmount: { type: Number, default: 0 },
    totalAmount: { type: Number, required: true },
    status: {
      type: String,
      enum: [
        'En attente',
        'Confirmée',
        'Confirmee',
        'En cours de livraison',
        'Livrée',
        'Livree',
        'Annulée',
        'Annulee'
      ],
      default: 'En attente'
    },
    paymentMethod: {
      type: String,
      default: 'Paiement à la livraison (Cash on Delivery)'
    }
  },
  {
    timestamps: true
  }
);

const Order = mongoose.model('Order', orderSchema);

export default Order;
