const express = require('express');
const router = express.Router();
const solutionsController = require('./solutions.controller');

/**
 * Solutions Routes
 * All routes are prefixed with /api/solutions
 * Note: Authentication removed for development
 */

// Generate solution
router.post('/generate', solutionsController.generateSolution.bind(solutionsController));

// Get solution
router.get('/:questionId', solutionsController.getSolution.bind(solutionsController));

// Publish/reject solution
router.patch('/publish/:contentId', solutionsController.publishSolution.bind(solutionsController));

module.exports = router;
