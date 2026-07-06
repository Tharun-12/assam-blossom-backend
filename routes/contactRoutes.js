const express = require("express");
const router = express.Router();
const db = require("../db");

// Submit contact form
router.post("/submit", async (req, res) => {
  try {
    const { name, email, phone, company, subject, message } = req.body;
    
    // Validation
    if (!name || !email || !phone || !subject || !message) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields"
      });
    }
    
    const query = `
      INSERT INTO contact_us (full_name, email, phone, company, subject, message)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    
    const values = [name, email, phone, company || null, subject, message];
    
    const [result] = await db.query(query, values);
    
    res.status(201).json({
      success: true,
      message: "Contact form submitted successfully",
      data: {
        id: result.insertId,
        name,
        email,
        phone,
        company,
        subject,
        message
      }
    });
    
  } catch (error) {
    console.error("Error submitting contact form:", error);
    res.status(500).json({
      success: false,
      message: "Failed to submit contact form",
      error: error.message
    });
  }
});

// Get all contact submissions (admin)
router.get("/all", async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT id, full_name, email, phone, company, subject, message, status, created_at 
      FROM contact_us 
      ORDER BY created_at DESC
    `);
    
    res.json({
      success: true,
      data: rows
    });
    
  } catch (error) {
    console.error("Error fetching contact submissions:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch contact submissions",
      error: error.message
    });
  }
});

// Update contact status (admin)
router.put("/:id/status", async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    const validStatuses = ['pending', 'read', 'replied'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status. Must be one of: pending, read, replied"
      });
    }
    
    const [result] = await db.query(
      "UPDATE contact_us SET status = ? WHERE id = ?",
      [status, id]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Contact submission not found"
      });
    }
    
    res.json({
      success: true,
      message: "Contact status updated successfully"
    });
    
  } catch (error) {
    console.error("Error updating contact status:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update contact status",
      error: error.message
    });
  }
});

module.exports = router;