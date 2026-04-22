const questionsService = require("./questions.service");

/**
 * Questions Controller
 * Handles HTTP requests/responses for questions
 */
class QuestionsController {
  /**
   * POST /api/ai/questions/generate
   * Generate questions using AI
   */
  async generateQuestions(req, res) {
    const { subject_id, topic_id } = req.body;

    if (!subject_id || !topic_id) {
      return res
        .status(400)
        .json({ error: "subject_id and topic_id are required" });
    }

    try {
      const result = await questionsService.generateQuestions(
        subject_id,
        topic_id,
      );

      return res.status(201).json({
        message: `${result.questions.length} questions generated and saved as draft`,
        subject: result.subject,
        topic: result.topic,
        questions: result.questions,
      });
    } catch (err) {
      console.error("[generate-questions] Error:", err.message);
      return res.status(500).json({
        error: "Failed to generate questions",
        detail: err.message,
      });
    }
  }

  /**
   * GET /api/ai/questions
   * Fetch all questions with optional filters
   */
  async getQuestions(req, res) {
    const { status, subject_id, topic_id } = req.query;

    try {
      const questions = await questionsService.getQuestions({
        status,
        subject_id,
        topic_id,
      });
      return res.json({ questions });
    } catch (err) {
      console.error("[questions] Error:", err.message);
      return res.status(500).json({ error: "Failed to fetch questions" });
    }
  }

  /**
   * GET /api/ai/questions/:id
   * Fetch a single question by ID with optional solution
   */
  async getQuestionById(req, res) {
    const { id } = req.params;

    try {
      const question = await questionsService.getQuestionById(id);
      return res.json({ question });
    } catch (err) {
      console.error("[question GET by id] Error:", err.message);
      return res.status(404).json({ error: err.message });
    }
  }

  /**
   * PATCH /api/ai/questions/:id
   * Update a draft question
   */
  async updateQuestion(req, res) {
    const { id } = req.params;
    const { content } = req.body;

    if (!content) {
      return res.status(400).json({ error: "content is required" });
    }

    try {
      const question = await questionsService.updateQuestion(id, content);
      return res.json({ question });
    } catch (err) {
      console.error("[questions PATCH] Error:", err.message);
      return res.status(404).json({ error: err.message });
    }
  }

  /**
   * PATCH /api/ai/questions/publish/:contentId
   * Publish or reject content
   */
  async publishContent(req, res) {
    const { contentId } = req.params;
    const { type, action } = req.body;

    if (!type || !action) {
      return res.status(400).json({ error: "type and action are required" });
    }

    try {
      const item = await questionsService.publishContent(
        contentId,
        type,
        action,
      );
      return res.json({
        message: `${type} ${action}ed successfully`,
        item,
      });
    } catch (err) {
      console.error("[publish] Error:", err.message);
      return res.status(404).json({ error: err.message });
    }
  }
}

module.exports = new QuestionsController();
