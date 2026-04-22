const express = require('express');
const router = express.Router();
const submissionsController = require('./submissions.controller');

/**
 * Submissions Routes
 * All routes are prefixed with /api/submissions
 * Note: Authentication removed for development
 */

// Check and evaluate answer
router.post('/check-answer', submissionsController.checkAnswer.bind(submissionsController));

// Get flagged submissions for review
router.get('/flagged', submissionsController.getFlaggedSubmissions.bind(submissionsController));

module.exports = router;
