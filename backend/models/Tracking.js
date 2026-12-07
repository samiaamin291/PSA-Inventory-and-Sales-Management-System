
const mongoose = require("mongoose");

const trackingSchema = new mongoose.Schema(
  {
    trackingId: {
      type: String,
      required: [true, "Tracking ID is required"],
      unique: true,
      trim: true,
    },

    orderId: {
      type: String,
      required: [true, "Order ID is required"],
      trim: true,
    },

    shipmentId: {
      type: String,
      default: "",
      trim: true,
    },

    carrier: {
      type: String,
      default: "",
      trim: true,
    },

    currentLocation: {
      type: String,
      required: [true, "Current location is required"],
      trim: true,
    },

    status: {
      type: String,
      enum: [
        "Pending",
        "Picked Up",
        "In Transit",
        "Out for Delivery",
        "Delivered",
        "Delayed",
      ],
      default: "Pending",
    },

    estimatedDelivery: {
      type: Date,
      default: null,
    },

    notes: {
      type: String,
      default: "",
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

const Tracking = mongoose.model("Tracking", trackingSchema);

module.exports = Tracking;
