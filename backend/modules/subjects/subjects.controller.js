const subjectsService = require('./subjects.service');

/**
 * Subjects Controller
 * Handles HTTP requests/responses for subjects and topics
 */
class SubjectsController {
  /**
   * GET /api/subjects
   * Get all subjects
   */
  async getAllSubjects(req, res) {
    try {
      const subjects = await subjectsService.getAllSubjects();
      return res.json({ subjects });
    } catch (err) {
      console.error('[subjects] Error:', err.message);
      return res.status(500).json({ error: 'Failed to fetch subjects' });
    }
  }

  /**
   * GET /api/subjects/with-topics
   * Get all subjects with their topics
   */
  async getAllSubjectsWithTopics(req, res) {
    try {
      const subjects = await subjectsService.getAllSubjectsWithTopics();
      return res.json({ subjects });
    } catch (err) {
      console.error('[subjects-with-topics] Error:', err.message);
      return res.status(500).json({ error: 'Failed to fetch subjects with topics' });
    }
  }

  /**
   * GET /api/subjects/:id
   * Get single subject with topics
   */
  async getSubjectById(req, res) {
    const { id } = req.params;

    try {
      const subject = await subjectsService.getSubjectById(id);
      return res.json({ subject });
    } catch (err) {
      console.error('[subject-by-id] Error:', err.message);
      return res.status(404).json({ error: err.message });
    }
  }

  /**
   * GET /api/subjects/:id/topics
   * Get topics by subject ID
   */
  async getTopicsBySubject(req, res) {
    const { id } = req.params;

    try {
      const topics = await subjectsService.getTopicsBySubject(id);
      return res.json({ topics });
    } catch (err) {
      console.error('[topics-by-subject] Error:', err.message);
      return res.status(404).json({ error: err.message });
    }
  }

  /**
   * POST /api/subjects
   * Create new subject (optional - for future use)
   */
  async createSubject(req, res) {
    const { name, description } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'name is required' });
    }

    try {
      const subject = await subjectsService.createSubject(name, description);
      return res.status(201).json({ subject });
    } catch (err) {
      console.error('[create-subject] Error:', err.message);
      return res.status(500).json({ error: 'Failed to create subject' });
    }
  }

  /**
   * POST /api/subjects/:id/topics
   * Create new topic (optional - for future use)
   */
  async createTopic(req, res) {
    const { id: subjectId } = req.params;
    const { name, description } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'name is required' });
    }

    try {
      const topic = await subjectsService.createTopic(subjectId, name, description);
      return res.status(201).json({ topic });
    } catch (err) {
      console.error('[create-topic] Error:', err.message);
      return res.status(404).json({ error: err.message });
    }
  }
}

module.exports = new SubjectsController();
