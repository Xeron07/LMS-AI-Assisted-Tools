const pool = require('../../config/database');

/**
 * Students Controller
 * Handles HTTP requests/responses for student data
 */
class StudentsController {
  /**
   * GET /api/students
   * Get all students
   */
  async getStudents(req, res) {
    try {
      const result = await pool.query(
        'SELECT id, name, email, created_at FROM students ORDER BY name'
      );
      return res.json({ students: result.rows });
    } catch (err) {
      console.error('[GET /api/students] Error:', err.message);
      return res.status(500).json({ error: 'Failed to fetch students' });
    }
  }

  /**
   * GET /api/students/:id
   * Get single student
   */
  async getStudent(req, res) {
    const { id } = req.params;

    try {
      const result = await pool.query(
        'SELECT id, name, email, created_at FROM students WHERE id = $1',
        [id]
      );

      if (!result.rows.length) {
        return res.status(404).json({ error: 'Student not found' });
      }

      return res.json({ student: result.rows[0] });
    } catch (err) {
      console.error('[GET /api/students/:id] Error:', err.message);
      return res.status(500).json({ error: 'Failed to fetch student' });
    }
  }

  /**
   * GET /api/students/:id/submissions
   * Get student's submissions
   */
  async getStudentSubmissions(req, res) {
    const { id } = req.params;

    try {
      const result = await pool.query(
        `SELECT
          s.id,
          s.question_id,
          s.answer,
          s.score,
          s.ai_score,
          s.flagged,
          s.created_at,
          q.type as question_type,
          q.content->>'question' as question_text,
          q.subject_id,
          sub.name as subject_name,
          q.topic_id,
          t.name as topic_name,
          ae.feedback,
          ae.confidence
        FROM submissions s
        JOIN questions q ON s.question_id = q.id
        LEFT JOIN subjects sub ON q.subject_id = sub.id
        LEFT JOIN topics t ON q.topic_id = t.id
        LEFT JOIN ai_evaluations ae ON s.id = ae.submission_id
        WHERE s.student_id = $1
        ORDER BY s.created_at DESC`,
        [id]
      );

      return res.json({ submissions: result.rows });
    } catch (err) {
      console.error('[GET /api/students/:id/submissions] Error:', err.message);
      return res.status(500).json({ error: 'Failed to fetch submissions' });
    }
  }

  /**
   * GET /api/students/:id/grades
   * Get student's grades
   */
  async getStudentGrades(req, res) {
    const { id } = req.params;

    try {
      const result = await pool.query(
        `SELECT
          g.id,
          g.assessment_id,
          g.score,
          g.graded_by,
          g.graded_at,
          a.title as assessment_title
        FROM grades g
        LEFT JOIN assessments a ON g.assessment_id = a.id
        WHERE g.student_id = $1
        ORDER BY g.graded_at DESC
        LIMIT 20`,
        [id]
      );

      return res.json({ grades: result.rows });
    } catch (err) {
      console.error('[GET /api/students/:id/grades] Error:', err.message);
      return res.status(500).json({ error: 'Failed to fetch grades' });
    }
  }
}

module.exports = new StudentsController();
