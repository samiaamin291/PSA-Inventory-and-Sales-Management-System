
const mongoose = require("mongoose");

const employeeSchema = new mongoose.Schema({
  employeeId: {
    type: String,
    unique: true
  },
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    default: ""
  },
  phone: {
    type: String,
    default: ""
  },
  position: {
    type: String,
    required: true
  },
  department: {
    type: String,
    default: ""
  },
  salary: {
    type: Number,
    default: 0,
    min: 0
  },
  joiningDate: {
    type: Date,
    default: Date.now
  },
  status: {
    type: String,
    enum: ["Active", "Inactive"],
    default: "Active"
  }
}, { timestamps: true });

employeeSchema.pre("validate", function () {
  if (!this.employeeId) {
    this.employeeId = `EMP-${Date.now()}`;
  }
});

module.exports = mongoose.model("Employee", employeeSchema);
