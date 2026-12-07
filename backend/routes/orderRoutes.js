
const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();

const Order = require("../models/Order");
const Product = require("../models/Product");

const stockIsReserved = (status) => status !== "Cancelled";

async function applyStockChange(productId, quantityChange) {
  if (!productId || quantityChange === 0) return true;
  if (quantityChange > 0) {
    const product = await Product.findOneAndUpdate(
      { _id: productId, quantity: { $gte: quantityChange } },
      { $inc: { quantity: -quantityChange } },
      { new: true }
    );
    return Boolean(product);
  }
  await Product.updateOne({ _id: productId }, { $inc: { quantity: -quantityChange } });
  return true;
}

function buildStockChanges(previousOrder, nextOrder) {
  const changes = new Map();
  const add = (productId, quantity) => {
    if (!productId || quantity === 0) return;
    const key = String(productId);
    changes.set(key, { productId, quantity: (changes.get(key)?.quantity || 0) + quantity });
  };
  if (previousOrder && stockIsReserved(previousOrder.status)) {
    add(previousOrder.product, -Number(previousOrder.quantity || 0));
  }
  if (nextOrder && stockIsReserved(nextOrder.status)) {
    add(nextOrder.product, Number(nextOrder.quantity || 0));
  }
  return [...changes.values()].filter((change) => change.quantity !== 0);
}

async function applyStockChanges(changes) {
  const applied = [];
  for (const change of changes) {
    if (!(await applyStockChange(change.productId, change.quantity))) {
      for (const previous of applied.reverse()) {
        await applyStockChange(previous.productId, -previous.quantity);
      }
      return false;
    }
    applied.push(change);
  }
  return applied;
}

async function rollbackStockChanges(applied) {
  for (const change of [...applied].reverse()) {
    await applyStockChange(change.productId, -change.quantity);
  }
}

// Get all orders
router.get("/", async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Add new order
router.post("/", async (req, res) => {
  try {
    const {
      customerName,
      customerPhone,
      productId,
      quantity,
      orderDate,
      status,
    } = req.body;

    if (!customerName || !productId || quantity === "" ||
        quantity === undefined || Number(quantity) < 1) {
      return res.status(400).json({
        message: "Please fill all required fields.",
      });
    }

    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({ message: "Invalid product selected." });
    }

    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({ message: "Selected product not found." });
    }

    const orderQuantity = Number(quantity);

    if (!Number.isInteger(orderQuantity) || orderQuantity < 1) {
      return res.status(400).json({
        message: "Quantity must be a whole number greater than zero.",
      });
    }

    if (orderQuantity > product.quantity) {
      return res.status(400).json({
        message: `Only ${product.quantity} units are available in stock.`,
      });
    }

    const order = new Order({
      orderId: "ORD-" + Date.now(),
      customerName,
      customerPhone: customerPhone || "",
      product: product._id,
      productName: product.name,
      productId: product.productId,
      quantity: orderQuantity,
      unitPrice: product.price,
      totalAmount: product.price * orderQuantity,
      orderDate: orderDate || new Date(),
      status: status || "Pending",
    });

    const stockChanges = buildStockChanges(null, order);
    const stockResult = await applyStockChanges(stockChanges);
    if (!stockResult) {
      return res.status(400).json({ message: "The selected product no longer has enough stock." });
    }

    let savedOrder;
    try {
      savedOrder = await order.save();
    } catch (error) {
      await rollbackStockChanges(stockResult);
      throw error;
    }
    res.status(201).json(savedOrder);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Update order
router.put("/:id", async (req, res) => {
  try {
    const {
      customerName,
      customerPhone,
      productId,
      quantity,
      orderDate,
      status,
    } = req.body;

    if (!customerName || !productId || quantity === "" ||
        quantity === undefined || Number(quantity) < 1) {
      return res.status(400).json({
        message: "Please fill all required fields.",
      });
    }

    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({ message: "Invalid product selected." });
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: "Order not found." });
    }

    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({ message: "Selected product not found." });
    }

    const orderQuantity = Number(quantity);

    if (!Number.isInteger(orderQuantity) || orderQuantity < 1) {
      return res.status(400).json({
        message: "Quantity must be a whole number greater than zero.",
      });
    }

    if (orderQuantity > product.quantity + (String(order.product) === String(product._id) && stockIsReserved(order.status) ? Number(order.quantity) : 0)) {
      return res.status(400).json({
        message: `Only ${product.quantity} units are available in stock.`,
      });
    }

    const originalOrder = {
      product: order.product,
      quantity: order.quantity,
      status: order.status,
    };
    order.customerName = customerName;
    order.customerPhone = customerPhone || "";
    order.product = product._id;
    order.productName = product.name;
    order.productId = product.productId;
    order.quantity = orderQuantity;
    order.unitPrice = product.price;
    order.totalAmount = product.price * orderQuantity;
    order.orderDate = orderDate || order.orderDate;
    order.status = status || order.status;

    const stockResult = await applyStockChanges(buildStockChanges(originalOrder, order));
    if (!stockResult) {
      return res.status(400).json({ message: "The selected product no longer has enough stock." });
    }

    let updatedOrder;
    try {
      updatedOrder = await order.save();
    } catch (error) {
      await rollbackStockChanges(stockResult);
      throw error;
    }
    res.json(updatedOrder);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Delete order
router.delete("/:id", async (req, res) => {
  try {
    const deletedOrder = await Order.findById(req.params.id);

    if (!deletedOrder) {
      return res.status(404).json({ message: "Order not found." });
    }

    await Order.deleteOne({ _id: deletedOrder._id });
    if (stockIsReserved(deletedOrder.status)) {
      await applyStockChange(deletedOrder.product, -Number(deletedOrder.quantity || 0));
    }

    res.json({ message: "Order deleted successfully." });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
