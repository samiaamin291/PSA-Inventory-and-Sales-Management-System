
const mongoose = require("mongoose");

const supplierSchema = new mongoose.Schema({
  supplierId: {
    type: String,
    unique: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  company: {
    type: String,
    default: ""
  },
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
  status: {
    type: String,
    enum: ["Active", "Inactive"],
    default: "Active"
  }
}, { timestamps: true });

supplierSchema.pre("validate", function () {
  if (!this.supplierId) {
    this.supplierId = `SUP-${Date.now()}`;
  }
});

module.exports = mongoose.model("Supplier", supplierSchema);
