
const express = require("express");
const mongoose = require("mongoose");
const Shipment = require("../models/Shipment");
const Order = require("../models/Order");

const router = express.Router();

// GET ALL SHIPMENTS
router.get("/", async (req, res) => {
  try {
    const shipments = await Shipment.find().sort({ createdAt: -1 });
    res.json(shipments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ADD SHIPMENT
router.post("/", async (req, res) => {
  try {
    const {
      order,
      deliveryAddress,
      courierName,
      trackingNumber,
      shipmentDate,
      status,
    } = req.body;

    if (!order || !deliveryAddress || !courierName || !trackingNumber) {
      return res.status(400).json({
        message: "Please fill in all required fields.",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(order)) {
      return res.status(400).json({ message: "Invalid order selected." });
    }

    const selectedOrder = await Order.findById(order);

    if (!selectedOrder) {
      return res.status(404).json({ message: "Order not found." });
    }

    const shipment = await Shipment.create({
      shipmentId: `SHP-${Date.now()}`,
      order: selectedOrder._id,
      orderId: selectedOrder.orderId,
      customerName: selectedOrder.customerName,
      deliveryAddress,
      courierName,
      trackingNumber,
      shipmentDate: shipmentDate || Date.now(),
      status: status || "Pending",
    });

    res.status(201).json({
      message: "Shipment added successfully.",
      shipment,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// UPDATE SHIPMENT
router.put("/:id", async (req, res) => {
  try {
    const {
      order,
      deliveryAddress,
      courierName,
      trackingNumber,
      shipmentDate,
      status,
    } = req.body;

    const shipment = await Shipment.findById(req.params.id);

    if (!shipment) {
      return res.status(404).json({ message: "Shipment not found." });
    }

    if (order) {
      if (!mongoose.Types.ObjectId.isValid(order)) {
        return res.status(400).json({ message: "Invalid order selected." });
      }

      const selectedOrder = await Order.findById(order);

      if (!selectedOrder) {
        return res.status(404).json({ message: "Order not found." });
      }

      shipment.order = selectedOrder._id;
      shipment.orderId = selectedOrder.orderId;
      shipment.customerName = selectedOrder.customerName;
    }

    if (deliveryAddress !== undefined) shipment.deliveryAddress = deliveryAddress;
    if (courierName !== undefined) shipment.courierName = courierName;
    if (trackingNumber !== undefined) shipment.trackingNumber = trackingNumber;
    if (shipmentDate) shipment.shipmentDate = shipmentDate;
    if (status) shipment.status = status;

    await shipment.save();

    res.json({
      message: "Shipment updated successfully.",
      shipment,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// DELETE SHIPMENT
router.delete("/:id", async (req, res) => {
  try {
    const shipment = await Shipment.findByIdAndDelete(req.params.id);

    if (!shipment) {
      return res.status(404).json({ message: "Shipment not found." });
    }

    res.json({ message: "Shipment deleted successfully." });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
