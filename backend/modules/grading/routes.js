const express = require("express");
const router = express.Router();
const gradingController = require("./grading.controller");

/**
 * Grading Routes
 * All routes are prefixed with /api/ai/grading
 * Note: Authentication removed for development
 */

// Get pending submissions
router.get("/pending", gradingController.getPending.bind(gradingController));

// Bulk save scores
router.patch("/bulk-save", gradingController.bulkSave.bind(gradingController));

module.exports = router;
