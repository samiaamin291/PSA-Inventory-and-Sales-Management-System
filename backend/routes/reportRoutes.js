
const express = require("express");
const mongoose = require("mongoose");
const Finance = require("../models/Finance");
const Product = require("../models/Product");
const Warehouse = require("../models/Warehouse");
const Order = require("../models/Order");
const Shipment = require("../models/Shipment");

const router = express.Router();

// Overall business report
router.get("/summary", async (req, res) => {
  try {
    const db = mongoose.connection.db;

    const [
      products,
      warehouses,
      orders,
      shipments,
      customers,
      suppliers,
      employees,
      finance
    ] = await Promise.all([
      db.collection("products").find({}).toArray(),
      db.collection("warehouses").find({}).toArray(),
      db.collection("orders").find({}).toArray(),
      db.collection("shipments").find({}).toArray(),
      db.collection("customers").countDocuments(),
      db.collection("suppliers").countDocuments(),
      db.collection("employees").countDocuments(),
      Finance.aggregate([
        {
          $group: {
            _id: "$type",
            total: { $sum: "$amount" }
          }
        }
      ])
    ]);

    const totalStock = products.reduce(
      (sum, item) => sum + (Number(item.quantity) || 0), 0
    );

    const inventoryValue = products.reduce(
      (sum, item) =>
        sum + (Number(item.price) || 0) * (Number(item.quantity) || 0), 0
    );

    const income = finance.find(item => item._id === "Income")?.total || 0;
    const expenses = finance.find(item => item._id === "Expense")?.total || 0;

    res.json({
      products: {
        count: products.length,
        totalStock,
        inventoryValue
      },
      warehouses: {
        count: warehouses.length
      },
      orders: {
        count: orders.length
      },
      shipments: {
        count: shipments.length,
        delivered: shipments.filter(item => item.status === "Delivered").length,
        inTransit: shipments.filter(item => item.status === "In Transit").length,
        pending: shipments.filter(item => item.status === "Pending").length
      },
      customers: { count: customers },
      suppliers: { count: suppliers },
      employees: { count: employees },
      finance: {
        income,
        expenses,
        profit: income - expenses
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/date-wise", async (req, res) => {
  try {
    const { from, to } = req.query;
    if (!from || !to || Number.isNaN(Date.parse(from)) || Number.isNaN(Date.parse(to))) {
      return res.status(400).json({ message: "Select a valid start and end date." });
    }

    const start = new Date(`${from}T00:00:00.000Z`);
    const end = new Date(`${to}T23:59:59.999Z`);
    if (start > end) {
      return res.status(400).json({ message: "The start date must be on or before the end date." });
    }

    const range = { $gte: start, $lte: end };
    const [products, warehouseCount, orders, shipments, finance, customers, suppliers, employees] = await Promise.all([
      Product.find().select("price quantity").lean(),
      Warehouse.countDocuments(),
      Order.find({ orderDate: range }).select("totalAmount status").lean(),
      Shipment.find({ shipmentDate: range }).select("status").lean(),
      Finance.find({ date: range }).select("type amount").lean(),
      mongoose.connection.db.collection("customers").countDocuments(),
      mongoose.connection.db.collection("suppliers").countDocuments(),
      mongoose.connection.db.collection("employees").countDocuments(),
    ]);

    const income = finance.filter((item) => item.type === "Income").reduce((sum, item) => sum + Number(item.amount || 0), 0);
    const expenses = finance.filter((item) => item.type === "Expense").reduce((sum, item) => sum + Number(item.amount || 0), 0);

    res.json({
      products: {
        count: products.length,
        totalStock: products.reduce((sum, item) => sum + Number(item.quantity || 0), 0),
        inventoryValue: products.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0), 0),
      },
      warehouses: { count: warehouseCount },
      orders: { count: orders.length, totalAmount: orders.reduce((sum, item) => sum + Number(item.totalAmount || 0), 0) },
      shipments: {
        count: shipments.length,
        pending: shipments.filter((item) => item.status === "Pending").length,
        inTransit: shipments.filter((item) => item.status === "In Transit").length,
        delivered: shipments.filter((item) => item.status === "Delivered").length,
      },
      customers: { count: customers },
      suppliers: { count: suppliers },
      employees: { count: employees },
      finance: { income, expenses, profit: income - expenses },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
