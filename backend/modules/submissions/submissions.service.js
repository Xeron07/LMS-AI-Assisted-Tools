const pool = require('../../config/database');
const aiService = require('../../services/ai.service');

/**
 * Submissions Service
 * Handles business logic for student answer submissions and evaluation
 */
class SubmissionsService {
  /**
   * Check and evaluate student answer
   */
  async checkAnswer(questionId, studentId, answer) {
    const client = await pool.connect();

    try {
      // Fetch the question
      const questionResult = await client.query(
        'SELECT * FROM questions WHERE id = $1 AND status = $2',
        [questionId, 'published']
      );

      if (!questionResult.rows.length) {
        throw new Error('Published question not found');
      }

      const question = questionResult.rows[0];
      const content = question.content;
      let score = null;
      let aiScore = null;
      let flagged = false;
      let evaluationData = null;

      if (question.type === 'mcq') {
        // MCQ: pure logic, no AI call needed
        const isCorrect = answer.trim().toUpperCase() === content.correct_answer.trim().toUpperCase();
        score = isCorrect ? 100 : 0;
        aiScore = score;
      } else if (question.type === 'short_answer') {
        // Short answer: send to AI for evaluation
        try {
          evaluationData = await aiService.checkShortAnswer(
            content.question,
            content.expected_answer,
            answer
          );
          aiScore = Math.round(evaluationData.confidence * 100);
          flagged = evaluationData.flagged;
        } catch (aiErr) {
          // Graceful degradation — AI failure must not crash submission
          console.error('[check-answer] AI evaluation failed:', aiErr.message);
          aiScore = null;
          flagged = true; // flag for manual review when AI is unavailable
        }
      }

      // Save submission
      const submissionResult = await client.query(
        `INSERT INTO submissions (student_id, question_id, answer, score, ai_score, flagged)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING *`,
        [studentId, questionId, answer, score, aiScore, flagged]
      );

      const submission = submissionResult.rows[0];

      // Save AI evaluation if we got one
      if (evaluationData) {
        await client.query(
          `INSERT INTO ai_evaluations (submission_id, confidence, feedback)
           VALUES ($1, $2, $3)`,
          [submission.id, evaluationData.confidence, evaluationData.feedback]
        );
      }

      return {
        submission: {
          id: submission.id,
          question_type: question.type,
          ai_score: aiScore,
          flagged,
          feedback: evaluationData?.feedback || null,
        },
      };
    } finally {
      client.release();
    }
  }

  /**
   * Get flagged submissions for teacher review
   */
  async getFlaggedSubmissions() {
    const result = await pool.query(
      `SELECT
         sub.id AS submission_id,
         sub.answer,
         sub.ai_score,
         sub.flagged,
         sub.created_at,
         st.name AS student_name,
         q.content->>'question' AS question_text,
         q.type AS question_type,
         ae.confidence,
         ae.feedback AS ai_feedback
       FROM submissions sub
       JOIN students st ON sub.student_id = st.id
       JOIN questions q ON sub.question_id = q.id
       LEFT JOIN ai_evaluations ae ON ae.submission_id = sub.id
       WHERE sub.flagged = true
       ORDER BY sub.created_at DESC`
    );

    return result.rows;
  }
}

module.exports = new SubmissionsService();
