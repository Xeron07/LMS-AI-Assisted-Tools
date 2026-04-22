const gradingService = require("./grading.service");

/**
 * Grading Controller
 * Handles HTTP requests/responses for grading operations
 */
class GradingController {
  /**
   * GET /api/ai/grading/pending
   * Get pending submissions
   */
  async getPending(req, res) {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;

    try {
      const result = await gradingService.getPendingSubmissions(page, limit);
      return res.json(result);
    } catch (err) {
      console.error("[grading/pending] Error:", err.message);
      return res
        .status(500)
        .json({ error: "Failed to fetch pending submissions" });
    }
  }

  /**
   * PATCH /api/ai/grading/bulk-save
   * Bulk save scores
   */
  async bulkSave(req, res) {
    const { scores } = req.body;

    if (!Array.isArray(scores) || !scores.length) {
      return res.status(400).json({ error: "scores array is required" });
    }

    try {
      const result = await gradingService.bulkSaveScores(scores);
      return res.json(result);
    } catch (err) {
      console.error("[bulk-save] Error:", err.message);
      return res.status(500).json({ error: "Failed to save scores" });
    }
  }
}

module.exports = new GradingController();
