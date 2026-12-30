import mongoose from 'mongoose';
import Order from '../models/Order.js';

let inMemoryOrders = [];

const isDBConnected = () => mongoose.connection.readyState === 1;

/**
 * @desc    Create a new customer order
 * @route   POST /api/orders
 * @access  Public
 */
export const createOrder = async (req, res, next) => {
  try {
    const { customer, items, subtotal, shippingFee, discountAmount, totalAmount, orderRef } = req.body;

    if (!customer || !customer.fullName || !customer.phone || !customer.address) {
      return res.status(400).json({
        success: false,
        message: 'Informations de livraison incomplètes (nom, téléphone et adresse requis).'
      });
    }

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Le panier de la commande est vide.'
      });
    }

    const reference = orderRef || `FRU-DZ-${Math.floor(1000 + Math.random() * 9000)}`;

    const orderData = {
      orderRef: reference,
      customer,
      items,
      subtotal: Number(subtotal) || 0,
      shippingFee: Number(shippingFee) || 0,
      discountAmount: Number(discountAmount) || 0,
      totalAmount: Number(totalAmount) || 0,
      status: 'En attente',
      paymentMethod: 'Paiement à la livraison (Cash on Delivery)'
    };

    if (isDBConnected()) {
      const createdOrder = await Order.create(orderData);
      console.log(`[Order] New order saved to MongoDB: ${createdOrder.orderRef} (${createdOrder.totalAmount} DZD)`);
      return res.status(201).json({
        success: true,
        message: 'Commande enregistrée avec succès dans la base de données MongoDB !',
        order: createdOrder
      });
    }

    // Fallback mémoire
    const createdOrder = {
      _id: `order_${Date.now()}`,
      id: `order_${Date.now()}`,
      ...orderData,
      createdAt: new Date().toISOString()
    };
    inMemoryOrders.unshift(createdOrder);
    console.log(`[Order] New order saved to memory: ${createdOrder.orderRef} (${createdOrder.totalAmount} DZD)`);

    return res.status(201).json({
      success: true,
      message: 'Commande enregistrée avec succès (mode résilient) !',
      order: createdOrder
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all orders
 * @route   GET /api/orders
 * @access  Public (ou admin)
 */
export const getOrders = async (req, res, next) => {
  try {
    if (isDBConnected()) {
      const orders = await Order.find().sort({ createdAt: -1 });
      return res.status(200).json(orders);
    }
    return res.status(200).json(inMemoryOrders);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get order by reference or ID
 * @route   GET /api/orders/:ref
 * @access  Public
 */
export const getOrderByRef = async (req, res, next) => {
  try {
    const { ref } = req.params;

    if (isDBConnected()) {
      const order = await Order.findOne({
        $or: [{ orderRef: ref }, { _id: mongoose.Types.ObjectId.isValid(ref) ? ref : null }]
      });
      if (!order) {
        return res.status(404).json({ success: false, message: 'Commande introuvable.' });
      }
      return res.status(200).json(order);
    }

    const order = inMemoryOrders.find((o) => o.orderRef === ref || o._id === ref);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Commande introuvable.' });
    }
    return res.status(200).json(order);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update order status
 * @route   PUT /api/orders/:id
 * @access  Protected (Admin / JWT)
 */
export const updateOrderStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    let { status } = req.body;

    if (status) {
      const lower = String(status).toLowerCase();
      if (lower.includes('confir')) status = 'Confirmée';
      else if (lower.includes('attente')) status = 'En attente';
      else if (lower.includes('cours') || lower.includes('livraison')) status = 'En cours de livraison';
      else if (lower.includes('livr')) status = 'Livrée';
      else if (lower.includes('annul')) status = 'Annulée';
    }

    if (isDBConnected()) {
      const order = await Order.findOne({
        $or: [{ orderRef: id }, { _id: mongoose.Types.ObjectId.isValid(id) ? id : null }]
      });
      if (!order) {
        return res.status(404).json({ success: false, message: 'Commande introuvable.' });
      }
      if (status) order.status = status;
      await order.save();
      return res.status(200).json(order);
    }

    const index = inMemoryOrders.findIndex((o) => o.orderRef === id || o._id === id || o.id === id);
    if (index === -1) {
      return res.status(404).json({ success: false, message: 'Commande introuvable.' });
    }
    if (status) inMemoryOrders[index].status = status;
    return res.status(200).json(inMemoryOrders[index]);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete an order
 * @route   DELETE /api/orders/:id
 * @access  Protected (Admin / JWT)
 */
export const deleteOrder = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (isDBConnected()) {
      const order = await Order.findOne({
        $or: [{ orderRef: id }, { _id: mongoose.Types.ObjectId.isValid(id) ? id : null }]
      });
      if (!order) {
        return res.status(404).json({ success: false, message: 'Commande introuvable.' });
      }
      await Order.findByIdAndDelete(order._id);
      return res.status(200).json({ success: true, message: 'Commande supprimée avec succès.' });
    }

    const index = inMemoryOrders.findIndex((o) => o.orderRef === id || o._id === id || o.id === id);
    if (index === -1) {
      return res.status(404).json({ success: false, message: 'Commande introuvable.' });
    }
    inMemoryOrders.splice(index, 1);
    return res.status(200).json({ success: true, message: 'Commande supprimée avec succès.' });
  } catch (error) {
    next(error);
  }
};
