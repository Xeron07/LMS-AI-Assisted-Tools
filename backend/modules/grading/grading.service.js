const pool = require('../../config/database');

/**
 * Grading Service
 * Handles business logic for bulk grading operations
 */
class GradingService {
  /**
   * Get pending submissions
   */
  async getPendingSubmissions(page = 1, limit = 20) {
    const offset = (page - 1) * limit;

    const result = await pool.query(
      `SELECT
         sub.id,
         sub.answer,
         sub.ai_score,
         sub.score,
         sub.flagged,
         sub.created_at,
         st.name AS student_name,
         st.id AS student_id,
         q.content->>'question' AS question_text,
         q.type AS question_type,
         q.content->>'options' AS question_options,
         q.content->>'correctAnswer' AS correct_answer,
         q.subject_id,
         subj.name AS subject_name,
         q.topic_id,
         t.name AS topic_name,
         ae.confidence,
         ae.feedback AS ai_feedback
       FROM submissions sub
       JOIN students st ON sub.student_id = st.id
       JOIN questions q ON sub.question_id = q.id
       LEFT JOIN subjects subj ON q.subject_id = subj.id
       LEFT JOIN topics t ON q.topic_id = t.id
       LEFT JOIN ai_evaluations ae ON ae.submission_id = sub.id
       WHERE sub.score IS NULL
       ORDER BY sub.created_at ASC
       LIMIT $1 OFFSET $2`,
      [limit, offset]
    );

    const countResult = await pool.query(
      'SELECT COUNT(*) FROM submissions WHERE score IS NULL'
    );

    return {
      submissions: result.rows,
      pagination: {
        page,
        limit,
        total: parseInt(countResult.rows[0].count),
        pages: Math.ceil(countResult.rows[0].count / limit),
      },
    };
  }

  /**
   * Bulk save scores
   */
  async bulkSaveScores(scores) {
    const client = await pool.connect();

    try {
      await client.query('BEGIN');

      for (const { submission_id, score } of scores) {
        await client.query(
          `UPDATE submissions SET score = $1 WHERE id = $2`,
          [score, submission_id]
        );
      }

      await client.query('COMMIT');
      return { message: `${scores.length} scores saved successfully` };
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }
}

module.exports = new GradingService();
