const pool = require('../../config/database');
const aiService = require('../../services/ai.service');

/**
 * Feedback Service
 * Handles business logic for student feedback generation
 */
class FeedbackService {
  /**
   * Generate student feedback
   */
  async generateStudentFeedback(studentId, period) {
    const client = await pool.connect();

    try {
      // Fetch student info
      const studentResult = await client.query(
        'SELECT * FROM students WHERE id = $1',
        [studentId]
      );

      if (!studentResult.rows.length) {
        throw new Error('Student not found');
      }

      const student = studentResult.rows[0];

      // Aggregate scores from submissions
      const submissionsResult = await client.query(
        `SELECT
           q.content->>'question' AS question,
           q.type,
           sub.ai_score,
           sub.score,
           s.name AS subject_name,
           t.name AS topic_name,
           sub.created_at
         FROM submissions sub
         JOIN questions q ON sub.question_id = q.id
         JOIN subjects s ON q.subject_id = s.id
         JOIN topics t ON q.topic_id = t.id
         WHERE sub.student_id = $1
         ORDER BY sub.created_at DESC
         LIMIT 20`,
        [studentId]
      );

      // Aggregate scores from grades table
      const gradesResult = await client.query(
        `SELECT
           g.score,
           g.graded_by,
           g.graded_at,
           a.title AS assessment_title,
           a.type AS assessment_type
         FROM grades g
         JOIN assessments a ON g.assessment_id = a.id
         WHERE g.student_id = $1
         ORDER BY g.graded_at DESC
         LIMIT 10`,
        [studentId]
      );

      const scoresSummary = {
        student_name: student.name,
        submissions: submissionsResult.rows,
        grades: gradesResult.rows,
        total_submissions: submissionsResult.rowCount,
        avg_ai_score: submissionsResult.rows
          .filter(r => r.ai_score !== null)
          .reduce((acc, r, _, arr) => acc + r.ai_score / arr.length, 0)
          .toFixed(1),
      };

      // Generate feedback via AI service
      const feedbackData = await aiService.generateStudentFeedback(
        student.name,
        scoresSummary
      );

      // Upsert feedback
      const existing = await client.query(
        'SELECT id FROM student_feedback WHERE student_id = $1 AND period = $2',
        [studentId, period]
      );

      let feedback;
      if (existing.rows.length) {
        const result = await client.query(
          `UPDATE student_feedback
           SET summary = $1, remedial_plan = $2, published_at = NULL
           WHERE student_id = $3 AND period = $4
           RETURNING *`,
          [feedbackData.summary, JSON.stringify(feedbackData.remedial_plan), studentId, period]
        );
        feedback = result.rows[0];
      } else {
        const result = await client.query(
          `INSERT INTO student_feedback (student_id, period, summary, remedial_plan)
           VALUES ($1, $2, $3, $4)
           RETURNING *`,
          [studentId, period, feedbackData.summary, JSON.stringify(feedbackData.remedial_plan)]
        );
        feedback = result.rows[0];
      }

      return {
        feedback: {
          id: feedback.id,
          student_id: feedback.student_id,
          period: feedback.period,
          summary: feedbackData.summary,
          remedial_plan: feedbackData.remedial_plan,
          published_at: feedback.published_at,
        },
      };
    } finally {
      client.release();
    }
  }

  /**
   * Get student feedback
   */
  async getStudentFeedback(studentId, isTeacher = false) {
    const query = isTeacher
      ? 'SELECT * FROM student_feedback WHERE student_id = $1 ORDER BY created_at DESC LIMIT 1'
      : 'SELECT * FROM student_feedback WHERE student_id = $1 AND published_at IS NOT NULL ORDER BY created_at DESC LIMIT 1';

    const result = await pool.query(query, [studentId]);

    if (!result.rows.length) {
      throw new Error('Feedback not found');
    }

    const feedback = result.rows[0];
    return {
      feedback: {
        id: feedback.id,
        student_id: feedback.student_id,
        period: feedback.period,
        summary: feedback.summary,
        remedial_plan: feedback.remedial_plan,
        published_at: feedback.published_at,
      },
    };
  }

  /**
   * Update student feedback
   */
  async updateFeedback(feedbackId, updates) {
    const { summary, remedial_plan } = updates;
    const client = await pool.connect();

    try {
      // Build update query dynamically based on provided fields
      const fields = [];
      const values = [];
      let paramCount = 1;

      if (summary !== undefined) {
        fields.push(`summary = $${paramCount}`);
        values.push(summary);
        paramCount++;
      }

      if (remedial_plan !== undefined) {
        fields.push(`remedial_plan = $${paramCount}`);
        values.push(JSON.stringify(remedial_plan));
        paramCount++;
      }

      if (fields.length === 0) {
        throw new Error('No fields to update');
      }

      values.push(feedbackId);

      const query = `
        UPDATE student_feedback
        SET ${fields.join(', ')}
        WHERE id = $${paramCount}
        RETURNING *
      `;

      const result = await client.query(query, values);

      if (!result.rows.length) {
        throw new Error('Feedback not found');
      }

      const feedback = result.rows[0];

      // Fetch student name for display
      const studentResult = await client.query(
        'SELECT name FROM students WHERE id = $1',
        [feedback.student_id]
      );

      return {
        id: feedback.id,
        student_id: feedback.student_id,
        student_name: studentResult.rows[0]?.name,
        period: feedback.period,
        summary: feedback.summary,
        remedial_plan: feedback.remedial_plan,
        published_at: feedback.published_at,
      };
    } finally {
      client.release();
    }
  }
}

module.exports = new FeedbackService();
