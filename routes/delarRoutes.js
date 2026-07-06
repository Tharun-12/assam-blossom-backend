const express = require("express");
const router = express.Router();
const db = require("../db");

// Submit dealer application
router.post("/submit", async (req, res) => {
  try {
    const {
      name, email, phone, company, city, state, pincode,
      shopName, shopType, yearsInBusiness, monthlySales, customerBase, message
    } = req.body;
    
    // Validation
    if (!name || !email || !phone || !city || !state || !pincode || 
        !shopName || !shopType || !yearsInBusiness || !monthlySales || !customerBase) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields"
      });
    }
    
    const query = `
      INSERT INTO dealers (
        full_name, email, phone, company, city, state, pincode,
        shop_name, shop_type, years_in_business, monthly_sales,
        customer_base, additional_info
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    
    const values = [
      name, email, phone, company || null,
      city, state, pincode,
      shopName, shopType, yearsInBusiness, monthlySales,
      customerBase, message || null
    ];
    
    const [result] = await db.query(query, values);
    
    res.status(201).json({
      success: true,
      message: "Dealer application submitted successfully",
      data: {
        id: result.insertId,
        name,
        email,
        phone,
        company,
        city,
        state,
        pincode,
        shopName,
        shopType,
        yearsInBusiness,
        monthlySales,
        customerBase,
        message
      }
    });
    
  } catch (error) {
    console.error("Error submitting dealer application:", error);
    res.status(500).json({
      success: false,
      message: "Failed to submit dealer application",
      error: error.message
    });
  }
});

// Get all dealer applications (admin)
router.get("/all", async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT id, full_name, email, phone, company, city, state, pincode,
             shop_name, shop_type, years_in_business, monthly_sales,
             customer_base, additional_info, status, created_at
      FROM dealers 
      ORDER BY created_at DESC
    `);
    
    res.json({
      success: true,
      data: rows
    });
    
  } catch (error) {
    console.error("Error fetching dealer applications:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch dealer applications",
      error: error.message
    });
  }
});

// Update dealer status (admin)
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
      "UPDATE dealers SET status = ? WHERE id = ?",
      [status, id]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Dealer application not found"
      });
    }
    
    res.json({
      success: true,
      message: "Dealer status updated successfully"
    });
    
  } catch (error) {
    console.error("Error updating dealer status:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update dealer status",
      error: error.message
    });
  }
});

module.exports = router;