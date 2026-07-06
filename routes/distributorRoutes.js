const express = require("express");
const router = express.Router();
const db = require("../db");

// Submit distributor application
router.post("/submit", async (req, res) => {
  try {
    const {
      name, email, phone, company, city, state, pincode, gst,
      experience, currentBusiness, TeamSize, investment, warehouse,
      message
    } = req.body;
    
    // Validation
    if (!name || !email || !phone || !city || !state || !pincode || 
        !experience || !currentBusiness || !TeamSize || !investment || !warehouse) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields"
      });
    }
    
    const query = `
      INSERT INTO distributors (
        full_name, email, phone, company, city, state, pincode, gst_number,
        years_in_business, current_business, team_size, investment_capacity,
        warehouse_facility, additional_info
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    
    const values = [
      name, email, phone, company || null,
      city, state, pincode, gst || null,
      experience, currentBusiness, TeamSize, investment,
      warehouse, message || null
    ];
    
    const [result] = await db.query(query, values);
    
    res.status(201).json({
      success: true,
      message: "Distributor application submitted successfully",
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
        experience,
        currentBusiness,
        TeamSize,
        investment,
        warehouse,
        message
      }
    });
    
  } catch (error) {
    console.error("Error submitting distributor application:", error);
    res.status(500).json({
      success: false,
      message: "Failed to submit distributor application",
      error: error.message
    });
  }
});

// Get all distributor applications (admin)
router.get("/all", async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT id, full_name, email, phone, company, city, state, pincode, 
             gst_number, years_in_business, current_business, team_size, 
             investment_capacity, warehouse_facility, additional_info, 
             status, created_at 
      FROM distributors 
      ORDER BY created_at DESC
    `);
    
    res.json({
      success: true,
      data: rows
    });
    
  } catch (error) {
    console.error("Error fetching distributor applications:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch distributor applications",
      error: error.message
    });
  }
});

// Update distributor status (admin)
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
      "UPDATE distributors SET status = ? WHERE id = ?",
      [status, id]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Distributor application not found"
      });
    }
    
    res.json({
      success: true,
      message: "Distributor status updated successfully"
    });
    
  } catch (error) {
    console.error("Error updating distributor status:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update distributor status",
      error: error.message
    });
  }
});

module.exports = router;