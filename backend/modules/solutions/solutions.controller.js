const solutionsService = require('./solutions.service');
const questionsService = require('../questions/questions.service');

/**
 * Solutions Controller
 * Handles HTTP requests/responses for solutions
 */
class SolutionsController {
  /**
   * POST /api/solutions/generate
   * Generate solution for a question
   */
  async generateSolution(req, res) {
    const { question_id } = req.body;

    if (!question_id) {
      return res.status(400).json({ error: 'question_id is required' });
    }

    try {
      const result = await solutionsService.generateSolution(question_id);

      return res.status(201).json({
        message: 'Solution generated successfully',
        ...result,
      });
    } catch (err) {
      console.error('[generate-solution] Error:', err.message);
      return res.status(500).json({
        error: 'Failed to generate solution',
        detail: err.message,
      });
    }
  }

  /**
   * GET /api/solutions/:questionId
   * Get solution for a question
   */
  async getSolution(req, res) {
    const { questionId } = req.params;

    try {
      // Always show all solutions (no auth for demo)
      const result = await solutionsService.getSolution(questionId, true);
      return res.json(result);
    } catch (err) {
      console.error('[solutions GET] Error:', err.message);
      return res.status(404).json({ error: err.message });
    }
  }

  /**
   * PATCH /api/solutions/publish/:contentId
   * Publish or reject a solution
   */
  async publishSolution(req, res) {
    const { contentId } = req.params;
    const { type, action } = req.body;

    if (!type || !action) {
      return res.status(400).json({ error: 'type and action are required' });
    }

    try {
      const item = await questionsService.publishContent(contentId, type, action);
      return res.json({
        message: `${type} ${action}ed successfully`,
        item,
      });
    } catch (err) {
      console.error('[publish solution] Error:', err.message);
      return res.status(404).json({ error: err.message });
    }
  }
}

module.exports = new SolutionsController();
