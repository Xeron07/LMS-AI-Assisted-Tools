const feedbackService = require('./feedback.service');

/**
 * Feedback Controller
 * Handles HTTP requests/responses for student feedback
 */
class FeedbackController {
  /**
   * POST /api/feedback/:studentId
   * Generate student feedback
   */
  async generateFeedback(req, res) {
    const { studentId } = req.params;
    const { period } = req.body;

    try {
      const result = await feedbackService.generateStudentFeedback(
        studentId,
        period || new Date().toISOString().slice(0, 7)
      );

      return res.status(201).json({
        message: 'Feedback generated successfully',
        ...result,
      });
    } catch (err) {
      console.error('[generate-feedback] Error:', err.message);
      return res.status(500).json({
        error: 'Failed to generate feedback',
        detail: err.message,
      });
    }
  }

  /**
   * GET /api/feedback/:studentId
   * Get student feedback
   */
  async getFeedback(req, res) {
    const { studentId } = req.params;

    try {
      // Show all feedback (no auth for demo)
      const result = await feedbackService.getStudentFeedback(studentId, true);
      return res.json(result);
    } catch (err) {
      console.error('[get-feedback] Error:', err.message);
      return res.status(404).json({ error: err.message });
    }
  }

  /**
   * PATCH /api/feedback/:feedbackId
   * Update student feedback
   */
  async updateFeedback(req, res) {
    const { feedbackId } = req.params;
    const { summary, remedial_plan } = req.body;

    if (!summary && !remedial_plan) {
      return res.status(400).json({
        error: 'At least one of summary or remedial_plan is required'
      });
    }

    try {
      const result = await feedbackService.updateFeedback(feedbackId, { summary, remedial_plan });
      return res.json({
        message: 'Feedback updated successfully',
        feedback: result
      });
    } catch (err) {
      console.error('[update-feedback] Error:', err.message);
      return res.status(500).json({ error: 'Failed to update feedback' });
    }
  }
}

module.exports = new FeedbackController();
