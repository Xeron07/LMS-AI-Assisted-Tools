const express = require('express');
const router = express.Router();
const feedbackController = require('./feedback.controller');

/**
 * Feedback Routes
 * All routes are prefixed with /api/feedback
 * Note: Authentication removed for development
 */

// Generate feedback
router.post('/:studentId', feedbackController.generateFeedback.bind(feedbackController));

// Get feedback
router.get('/:studentId', feedbackController.getFeedback.bind(feedbackController));

// Update feedback
router.patch('/:feedbackId', feedbackController.updateFeedback.bind(feedbackController));

module.exports = router;
