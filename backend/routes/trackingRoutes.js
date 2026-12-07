
const express = require("express");
const router = express.Router();

const Tracking = require("../models/Tracking");

// ==========================================
// GET ALL TRACKING RECORDS
// ==========================================

router.get("/", async (req, res) => {
  try {
    const records = await Tracking.find().sort({ createdAt: -1 });

    res.status(200).json(records);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch tracking records",
      error: error.message,
    });
  }
});

// ==========================================
// GET SINGLE TRACKING RECORD
// ==========================================

router.get("/:id", async (req, res) => {
  try {
    const record = await Tracking.findById(req.params.id);

    if (!record) {
      return res.status(404).json({
        message: "Tracking record not found",
      });
    }

    res.status(200).json(record);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch tracking record",
      error: error.message,
    });
  }
});

// ==========================================
// ADD TRACKING RECORD
// ==========================================

router.post("/", async (req, res) => {
  try {
    const {
      trackingId,
      orderId,
      shipmentId,
      carrier,
      currentLocation,
      status,
      estimatedDelivery,
      notes,
    } = req.body;

    const existingRecord = await Tracking.findOne({ trackingId });

    if (existingRecord) {
      return res.status(400).json({
        message: "Tracking ID already exists",
      });
    }

    const newRecord = new Tracking({
      trackingId,
      orderId,
      shipmentId,
      carrier,
      currentLocation,
      status,
      estimatedDelivery,
      notes,
    });

    const savedRecord = await newRecord.save();

    res.status(201).json({
      message: "Tracking record added successfully",
      record: savedRecord,
    });
  } catch (error) {
    res.status(400).json({
      message: "Failed to add tracking record",
      error: error.message,
    });
  }
});

// ==========================================
// UPDATE TRACKING RECORD
// ==========================================

router.put("/:id", async (req, res) => {
  try {
    const updatedRecord = await Tracking.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!updatedRecord) {
      return res.status(404).json({
        message: "Tracking record not found",
      });
    }

    res.status(200).json({
      message: "Tracking record updated successfully",
      record: updatedRecord,
    });
  } catch (error) {
    res.status(400).json({
      message: "Failed to update tracking record",
      error: error.message,
    });
  }
});

// ==========================================
// DELETE TRACKING RECORD
// ==========================================

router.delete("/:id", async (req, res) => {
  try {
    const deletedRecord = await Tracking.findByIdAndDelete(
      req.params.id
    );

    if (!deletedRecord) {
      return res.status(404).json({
        message: "Tracking record not found",
      });
    }

    res.status(200).json({
      message: "Tracking record deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete tracking record",
      error: error.message,
    });
  }
});

// ==========================================
// EXPORT ROUTER
// ==========================================

module.exports = router;
