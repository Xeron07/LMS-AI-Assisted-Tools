const express = require("express");
const router = express.Router();
const questionsController = require("./questions.controller");

/**
 * Questions Routes
 * All routes are prefixed with /api/ai/questions
 * Note: Authentication removed for development
 * Note: Subjects and topics are now in the subjects module
 */

// Generate questions
router.post(
  "/generate",
  questionsController.generateQuestions.bind(questionsController),
);

// Get questions with filters
router.get("/", questionsController.getQuestions.bind(questionsController));

// Get single question by ID
router.get(
  "/:id",
  questionsController.getQuestionById.bind(questionsController),
);

// Update specific question
router.patch(
  "/:id",
  questionsController.updateQuestion.bind(questionsController),
);

// Publish/reject content
router.patch(
  "/publish/:contentId",
  questionsController.publishContent.bind(questionsController),
);

module.exports = router;
