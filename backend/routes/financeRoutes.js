const express = require("express");
const router = express.Router();
const Finance = require("../models/Finance");

// Get all finance records
router.get("/", async (req, res) => {
  try {
    const records = await Finance.find().sort({ date: -1 });

    res.json(records);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch finance records",
      error: error.message,
    });
  }
});

// Get summary
router.get("/summary", async (req, res) => {
  try {
    const records = await Finance.find();

    let income = 0;
    let expenses = 0;

    records.forEach((record) => {
      if (record.type === "Income") {
        income += Number(record.amount);
      } else {
        expenses += Number(record.amount);
      }
    });

    res.json({
      income,
      expenses,
      profit: income - expenses,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to calculate finance summary",
      error: error.message,
    });
  }
});

// Add finance record
router.post("/", async (req, res) => {
  try {
    const record = new Finance(req.body);
    const savedRecord = await record.save();

    res.status(201).json(savedRecord);
  } catch (error) {
    res.status(400).json({
      message: "Failed to add finance record",
      error: error.message,
    });
  }
});

// Update finance record
router.put("/:id", async (req, res) => {
  try {
    const updatedRecord = await Finance.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!updatedRecord) {
      return res.status(404).json({
        message: "Finance record not found",
      });
    }

    res.json(updatedRecord);
  } catch (error) {
    res.status(400).json({
      message: "Failed to update finance record",
      error: error.message,
    });
  }
});

// Delete finance record
router.delete("/:id", async (req, res) => {
  try {
    const deletedRecord = await Finance.findByIdAndDelete(req.params.id);

    if (!deletedRecord) {
      return res.status(404).json({
        message: "Finance record not found",
      });
    }

    res.json({
      message: "Finance record deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete finance record",
      error: error.message,
    });
  }
});

module.exports = router;
