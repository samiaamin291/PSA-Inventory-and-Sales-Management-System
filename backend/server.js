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
const { askQuestion } = require("../general_knowledge_bot/server");

const app = express();

const allowedOrigins = (process.env.FRONTEND_URL || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

// ======================================================
// MIDDLEWARE
// ======================================================

app.use(cors({
  origin(origin, callback) {
    // Allow command-line and service-to-service requests without an Origin header.
    if (!origin || process.env.NODE_ENV !== "production" || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error("This website is not allowed to access the API."));
  },
}));
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api", requireAuth);

app.get("/healthz", (req, res) => {
  res.json({ status: "success" });
});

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
app.post("/api/knowledge/ask", askQuestion);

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

app.use((error, req, res, next) => {
  if (error.message === "This website is not allowed to access the API.") {
    return res.status(403).json({ message: error.message });
  }
  console.error("Request failed:", error.message);
  return res.status(500).json({ message: "Internal server error." });
});

// ======================================================
// SERVER
// ======================================================

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    for (const key of ["MONGO_URI", "AUTH_SECRET"]) {
      if (!process.env[key]) throw new Error(`${key} is not configured`);
    }
    if (process.env.NODE_ENV === "production" && allowedOrigins.length === 0) {
      throw new Error("FRONTEND_URL is not configured for production");
    }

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
