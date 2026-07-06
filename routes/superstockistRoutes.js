const express = require("express");
const router = express.Router();
const db = require("../db");

// Submit super stockist application
router.post("/submit", async (req, res) => {
  try {
    const {
      name, email, phone, company, city, state, pincode, gst,
      existingNetwork, storageCapacity, logisticsCapability, 
      regionsCovered, fleetSize, message
    } = req.body;
    
    // Validation
    if (!name || !email || !phone || !city || !state || !pincode || 
        !existingNetwork || !storageCapacity || !logisticsCapability || 
        !regionsCovered || !fleetSize) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields"
      });
    }
    
    const query = `
      INSERT INTO super_stockists (
        full_name, email, phone, company, city, state, pincode, gst_number,
        existing_network, storage_capacity, logistics_capability,
        regions_covered, fleet_size, additional_info
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    
    const values = [
      name, email, phone, company || null,
      city, state, pincode, gst || null,
      existingNetwork, storageCapacity, logisticsCapability,
      regionsCovered, fleetSize, message || null
    ];
    
    const [result] = await db.query(query, values);
    
    res.status(201).json({
      success: true,
      message: "Super stockist application submitted successfully",
      data: {
        id: result.insertId,
        name,
        email,
        phone,
        company,
        city,
        state,
        pincode,
        gst,
        existingNetwork,
        storageCapacity,
        logisticsCapability,
        regionsCovered,
        fleetSize,
        message
      }
    });
    
  } catch (error) {
    console.error("Error submitting super stockist application:", error);
    res.status(500).json({
      success: false,
      message: "Failed to submit super stockist application",
      error: error.message
    });
  }
});

// Get all super stockist applications (admin)
router.get("/all", async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT id, full_name, email, phone, company, city, state, pincode,
             gst_number, existing_network, storage_capacity, logistics_capability,
             regions_covered, fleet_size, additional_info, status, created_at
      FROM super_stockists 
      ORDER BY created_at DESC
    `);
    
    res.json({
      success: true,
      data: rows
    });
    
  } catch (error) {
    console.error("Error fetching super stockist applications:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch super stockist applications",
      error: error.message
    });
  }
});

// Update super stockist status (admin)
router.put("/:id/status", async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    const validStatuses = ['pending', 'reviewed', 'approved', 'rejected'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status. Must be one of: pending, reviewed, approved, rejected"
      });
    }
    
    const [result] = await db.query(
      "UPDATE super_stockists SET status = ? WHERE id = ?",
      [status, id]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Super stockist application not found"
      });
    }
    
    res.json({
      success: true,
      message: "Super stockist status updated successfully"
    });
    
  } catch (error) {
    console.error("Error updating super stockist status:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update super stockist status",
      error: error.message
    });
  }
});

module.exports = router;