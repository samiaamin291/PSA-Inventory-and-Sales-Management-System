const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");

// ======================================================
// ALL ROUTES
// ======================================================

// Inventory / Products
const productRoutes = require("./routes/productRoutes");

// Warehouses
const warehouseRoutes = require("./routes/warehouseRoutes");

// Orders
const orderRoutes = require("./routes/orderRoutes");

// Shipments
const shipmentRoutes = require("./routes/shipmentRoutes");

// Finance
const financeRoutes = require("./routes/financeRoutes");

// Customers
const customerRoutes = require("./routes/customerRoutes");

// Suppliers
const supplierRoutes = require("./routes/supplierRoutes");

// Employees
const employeeRoutes = require("./routes/employeeRoutes");

// Tracking
const trackingRoutes = require("./routes/trackingRoutes");

// Reports
const reportRoutes = require("./routes/reportRoutes");

// Settings
const settingsRoutes = require("./routes/settingsRoutes");
const authRoutes = require("./routes/authRoutes");
const requireAuth = require("./middleware/requireAuth");

const app = express();

// ======================================================
// MIDDLEWARE
// ======================================================

app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api", requireAuth);

// ======================================================
// API ROUTES
// ======================================================

// Inventory / Products
app.use("/api/products", productRoutes);

// Warehouses
app.use("/api/warehouses", warehouseRoutes);

// Orders
app.use("/api/orders", orderRoutes);

// Shipments
app.use("/api/shipments", shipmentRoutes);

// Finance
app.use("/api/finance", financeRoutes);

// Customers
app.use("/api/customers", customerRoutes);

// Suppliers
app.use("/api/suppliers", supplierRoutes);

// Employees
app.use("/api/employees", employeeRoutes);

// Tracking
app.use("/api/tracking", trackingRoutes);

// Reports
app.use("/api/reports", reportRoutes);

// Settings
app.use("/api/settings", settingsRoutes);

// ======================================================
// HOME / API STATUS
// ======================================================

app.get("/", (req, res) => {
  res.json({
    message: "PSA inventery API is Running!",
    status: "success",
    modules: [
      "Products",
      "Warehouses",
      "Orders",
      "Shipments",
      "Finance",
      "Customers",
      "Suppliers",
      "Employees",
      "Tracking",
      "Reports",
      "Settings",
    ],
  });
});

// ======================================================
// 404 API HANDLER
// ======================================================

app.use((req, res) => {
  res.status(404).json({
    message: "API route not found",
    path: req.originalUrl,
  });
});

// ======================================================
// SERVER
// ======================================================

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log("All Inventory Management APIs are ready.");
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
  }
};

startServer();
