
const mongoose = require("mongoose");

const settingSchema = new mongoose.Schema({
  businessName: {
    type: String,
    default: "PSA inventery"
  },
  dateFormat: {
    type: String,
    enum: ["DD/MM/YYYY", "MM/DD/YYYY", "YYYY-MM-DD"],
    default: "DD/MM/YYYY"
  },
  lowStockAlert: { type: Boolean, default: true },
  orderNotifications: { type: Boolean, default: true },
  shipmentNotifications: { type: Boolean, default: true },
  emailNotifications: { type: Boolean, default: false },
  email: {
    type: String,
    default: ""
  },
  phone: {
    type: String,
    default: ""
  },
  address: {
    type: String,
    default: ""
  },
  currency: {
    type: String,
    default: "PKR"
  },
  taxRate: {
    type: Number,
    default: 0
  },
  lowStockLimit: {
    type: Number,
    default: 5
  }
}, { timestamps: true });

module.exports = mongoose.model("Setting", settingSchema);
