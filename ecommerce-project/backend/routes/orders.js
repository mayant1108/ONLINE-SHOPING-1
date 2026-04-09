const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const User = require('../models/User');
const { verifyToken, verifyAdmin } = require('../middleware/auth');

router.post('/', verifyToken, async (req, res) => {
  try {
    const { items, totalAmount, shippingAddress } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'At least one cart item is required' });
    }

    if (!Number(totalAmount) || Number(totalAmount) <= 0) {
      return res.status(400).json({ message: 'A valid order total is required' });
    }

    const user = await User.findById(req.user.userId).select('address');
    const resolvedAddress = shippingAddress || user?.address;

    if (!resolvedAddress?.street || !resolvedAddress?.city || !resolvedAddress?.country) {
      return res.status(400).json({ message: 'Shipping address is required before checkout' });
    }

    const order = new Order({
      user: req.user.userId,
      items,
      totalAmount: Number(totalAmount),
      shippingAddress: resolvedAddress
    });

    await order.save();
    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/my-orders', verifyToken, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.userId })
      .sort({ createdAt: -1 })
      .populate('items.product');

    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const orders = await Order.find()
      .sort({ createdAt: -1 })
      .populate('user', 'name email')
      .populate('items.product');

    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/:id/status', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findByIdAndUpdate(req.params.id, { status }, { new: true });
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
