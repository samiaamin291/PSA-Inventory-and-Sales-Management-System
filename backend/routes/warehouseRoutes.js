const express = require("express");
const router = express.Router();
const Warehouse = require("../models/Warehouse");

// Get all warehouses
router.get("/", async (req, res) => {
  try {
    const warehouses = await Warehouse.find().sort({ createdAt: -1 });
    res.json(warehouses);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// Add warehouse
router.post("/", async (req, res) => {
  try {
    const {
      name,
      location,
      manager,
      capacity,
      status,
    } = req.body;

    if (
      !name ||
      !location ||
      !manager ||
      capacity === undefined ||
      capacity === ""
    ) {
      return res.status(400).json({
        message: "Please fill all required fields.",
      });
    }

    const warehouse = new Warehouse({
      warehouseId: "WH-" + Date.now(),
      name,
      location,
      manager,
      capacity: Number(capacity),
      status: status || "Active",
    });

    const savedWarehouse = await warehouse.save();

    res.status(201).json(savedWarehouse);
  } catch (error) {
    res.status(400).json({
      message: error.message,
    });
  }
});

// Update warehouse
router.put("/:id", async (req, res) => {
  try {
    const updatedWarehouse = await Warehouse.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!updatedWarehouse) {
      return res.status(404).json({
        message: "Warehouse not found.",
      });
    }

    res.json(updatedWarehouse);
  } catch (error) {
    res.status(400).json({
      message: error.message,
    });
  }
});

// Delete warehouse
router.delete("/:id", async (req, res) => {
  try {
    const deletedWarehouse = await Warehouse.findByIdAndDelete(
      req.params.id
    );

    if (!deletedWarehouse) {
      return res.status(404).json({
        message: "Warehouse not found.",
      });
    }

    res.json({
      message: "Warehouse deleted successfully.",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

module.exports = router;