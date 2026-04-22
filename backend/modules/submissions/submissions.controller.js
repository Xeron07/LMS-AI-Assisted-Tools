const submissionsService = require('./submissions.service');

/**
 * Submissions Controller
 * Handles HTTP requests/responses for student submissions
 */
class SubmissionsController {
  /**
   * POST /api/submissions/check-answer
   * Check and evaluate student answer
   */
  async checkAnswer(req, res) {
    const { question_id, student_id, answer } = req.body;

    if (!question_id || !student_id || answer === undefined) {
      return res.status(400).json({
        error: 'question_id, student_id, and answer are required'
      });
    }

    try {
      const result = await submissionsService.checkAnswer(question_id, student_id, answer);

      return res.status(201).json({
        message: 'Answer submitted and evaluated',
        ...result,
      });
    } catch (err) {
      console.error('[check-answer] Error:', err.message);
      return res.status(404).json({ error: err.message });
    }
  }

  /**
   * GET /api/submissions/flagged
   * Get flagged submissions for teacher review
   */
  async getFlaggedSubmissions(req, res) {
    try {
      const flaggedSubmissions = await submissionsService.getFlaggedSubmissions();
      return res.json({ flagged_submissions: flaggedSubmissions });
    } catch (err) {
      console.error('[flagged-submissions] Error:', err.message);
      return res.status(500).json({ error: 'Failed to fetch flagged submissions' });
    }
  }
}

module.exports = new SubmissionsController();
